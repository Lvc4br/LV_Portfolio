"""Private WebAuthn Passkey and device/session management routes."""
import base64
import hashlib
import json
import logging
import secrets
from datetime import datetime, timedelta, timezone
from urllib.parse import urlsplit

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, Field
from sqlalchemy import update
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session
from webauthn import (
    generate_authentication_options,
    generate_registration_options,
    options_to_json,
    verify_authentication_response,
    verify_registration_response,
)
from webauthn.helpers.structs import (
    AuthenticatorSelectionCriteria,
    PublicKeyCredentialDescriptor,
    ResidentKeyRequirement,
    UserVerificationRequirement,
)

from . import models
from .admin_core import admin_settings
from .auth import current_admin, create_token, verify_admin
from .db import get_db
from .mfa import decrypt_totp_secret, verify_totp
from .rate_limit import rate_limit

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/v1/admin", tags=["private-admin-security"])
CHALLENGE_TTL = timedelta(minutes=5)


class Reauthentication(BaseModel):
    username: str = Field(min_length=1, max_length=160)
    password: str = Field(min_length=1, max_length=1024)
    totp_code: str = Field(pattern=r"^[0-9]{6}$")


class PasskeyRegistrationStart(Reauthentication):
    label: str = Field(min_length=1, max_length=100)


class PasskeyRename(BaseModel):
    label: str = Field(min_length=1, max_length=100)


def _b64encode(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).decode("ascii").rstrip("=")


def _b64decode(value: str) -> bytes:
    if not isinstance(value, str) or not value or len(value) > 8192:
        raise ValueError("Invalid base64url value")
    return base64.b64decode(value + "=" * (-len(value) % 4), altchars=b"-_", validate=True)


def _webauthn_relying_party() -> tuple[str, str]:
    origins = [item.strip().rstrip("/") for item in admin_settings.cors_origins.split(",") if item.strip()]
    if len(origins) != 1:
        raise HTTPException(503, "Passkeys exigem uma única origem administrativa HTTPS configurada.")
    parsed = urlsplit(origins[0])
    if not parsed.hostname or parsed.path or parsed.query or parsed.fragment or parsed.username or parsed.password:
        raise HTTPException(503, "Origem WebAuthn administrativa inválida.")
    if parsed.scheme != "https" and parsed.hostname not in {"localhost", "127.0.0.1"}:
        raise HTTPException(503, "Passkeys exigem HTTPS.")
    return parsed.hostname.lower(), origins[0]


def _now() -> datetime:
    return datetime.now(timezone.utc)


def _cleanup_expired_challenges(db: Session, now: datetime) -> None:
    cutoff = now - timedelta(days=1)
    expired_ids = [
        row[0]
        for row in db.query(models.AdminWebAuthnChallenge.id)
        .filter(models.AdminWebAuthnChallenge.expires_at < cutoff)
        .limit(100)
        .all()
    ]
    if expired_ids:
        db.query(models.AdminWebAuthnChallenge).filter(
            models.AdminWebAuthnChallenge.id.in_(expired_ids)
        ).delete(synchronize_session=False)


def _consume_challenge(db: Session, challenge: bytes, purpose: str, subject: str | None, now: datetime):
    digest = hashlib.sha256(challenge).hexdigest()
    row = db.query(models.AdminWebAuthnChallenge).filter_by(
        challenge_digest=digest, purpose=purpose, admin_subject=subject, consumed_at=None
    ).first()
    if row is None:
        raise HTTPException(401, "Autenticação Passkey inválida ou expirada.")
    expires = row.expires_at
    if expires.tzinfo is None:
        expires = expires.replace(tzinfo=timezone.utc)
    if expires <= now:
        raise HTTPException(401, "Autenticação Passkey inválida ou expirada.")
    consumed = db.execute(
        update(models.AdminWebAuthnChallenge)
        .where(
            models.AdminWebAuthnChallenge.id == row.id,
            models.AdminWebAuthnChallenge.consumed_at.is_(None),
            models.AdminWebAuthnChallenge.expires_at > now,
        )
        .values(consumed_at=now)
        .execution_options(synchronize_session=False)
    )
    if consumed.rowcount != 1:
        db.rollback()
        raise HTTPException(401, "Autenticação Passkey inválida ou expirada.")
    db.commit()
    return row


def _challenge_from_client_data(credential: dict, expected_type: str) -> bytes:
    try:
        encoded = credential["response"]["clientDataJSON"]
        client_data = json.loads(_b64decode(encoded).decode("utf-8"))
        if client_data.get("type") != expected_type or not isinstance(client_data.get("challenge"), str):
            raise ValueError("Unexpected WebAuthn client data")
        return _b64decode(client_data["challenge"])
    except (KeyError, TypeError, ValueError, UnicodeDecodeError, json.JSONDecodeError):
        raise HTTPException(401, "Autenticação Passkey inválida ou expirada.")


def _reauthenticate(subject: str, payload: Reauthentication, db: Session, now: datetime) -> None:
    if payload.username != subject or not verify_admin(payload.username, payload.password):
        raise HTTPException(401, "Reautenticação inválida.")
    credential = db.query(models.AdminMfaCredential).filter_by(
        admin_subject=subject, enabled=True
    ).first()
    if credential is None:
        raise HTTPException(403, "Configure o segundo fator antes de registrar ou remover Passkeys.")
    secret = decrypt_totp_secret(credential.encrypted_secret, admin_settings.admin_mfa_encryption_key)
    accepted_step = verify_totp(secret, payload.totp_code, now=int(now.timestamp()))
    if accepted_step is None:
        raise HTTPException(401, "Reautenticação inválida.")
    consumed = db.execute(
        update(models.AdminMfaCredential)
        .where(
            models.AdminMfaCredential.id == credential.id,
            models.AdminMfaCredential.enabled.is_(True),
            (models.AdminMfaCredential.last_totp_step.is_(None))
            | (models.AdminMfaCredential.last_totp_step < accepted_step),
        )
        .values(last_totp_step=accepted_step, updated_at=now)
    )
    if consumed.rowcount != 1:
        db.rollback()
        raise HTTPException(401, "Reautenticação inválida.")
    db.commit()


def _audit(db: Session, request: Request, event_type: str, entity_id: int | None = None) -> None:
    db.add(models.AdminAuditEvent(
        event_type=event_type,
        entity_type="admin_passkey" if entity_id is not None else None,
        entity_id=entity_id,
        admin_subject=getattr(request.state, "admin_subject", None),
        session_id=getattr(request.state, "admin_session_id", None),
        outcome="success",
        created_at=_now(),
    ))


@router.post(
    "/passkeys/registration/options",
    dependencies=[Depends(current_admin), Depends(rate_limit("admin-passkey-register-options", 5, 300))],
)
def passkey_registration_options(
    payload: PasskeyRegistrationStart,
    subject: str = Depends(current_admin),
    db: Session = Depends(get_db),
):
    now = _now()
    _cleanup_expired_challenges(db, now)
    _reauthenticate(subject, payload, db, now)
    rp_id, _ = _webauthn_relying_party()
    existing = db.query(models.AdminWebAuthnCredential).filter_by(
        admin_subject=subject, revoked_at=None
    ).all()
    if len(existing) >= 10:
        raise HTTPException(409, "Limite de 10 Passkeys registradas atingido.")
    mfa_credential = db.query(models.AdminMfaCredential).filter_by(
        admin_subject=subject, enabled=True
    ).first()
    if mfa_credential is None:
        raise HTTPException(403, "Configure o segundo fator antes de registrar Passkeys.")
    if not mfa_credential.webauthn_user_handle:
        mfa_credential.webauthn_user_handle = _b64encode(secrets.token_bytes(32))
        db.flush()
    options = generate_registration_options(
        rp_id=rp_id,
        rp_name="LV Digital Works",
        user_id=_b64decode(mfa_credential.webauthn_user_handle),
        user_name=subject,
        user_display_name="LV Digital Works Administrator",
        exclude_credentials=[
            PublicKeyCredentialDescriptor(id=_b64decode(item.credential_id))
            for item in existing
        ],
        authenticator_selection=AuthenticatorSelectionCriteria(
            resident_key=ResidentKeyRequirement.REQUIRED,
            user_verification=UserVerificationRequirement.REQUIRED,
        ),
    )
    challenge = bytes(options.challenge)
    db.add(models.AdminWebAuthnChallenge(
        challenge_digest=hashlib.sha256(challenge).hexdigest(),
        purpose="registration",
        admin_subject=subject,
        created_at=now,
        expires_at=now + CHALLENGE_TTL,
        consumed_at=None,
    ))
    db.commit()
    return {"options": json.loads(options_to_json(options))}


@router.post(
    "/passkeys/registration/verify",
    dependencies=[Depends(current_admin), Depends(rate_limit("admin-passkey-register-verify", 5, 300))],
)
def passkey_registration_verify(
    credential: dict,
    label: str,
    request: Request,
    subject: str = Depends(current_admin),
    db: Session = Depends(get_db),
):
    if not isinstance(label, str) or not label.strip() or len(label.strip()) > 100:
        raise HTTPException(422, "Informe um nome de dispositivo com até 100 caracteres.")
    challenge = _challenge_from_client_data(credential, "webauthn.create")
    _consume_challenge(db, challenge, "registration", subject, _now())
    rp_id, origin = _webauthn_relying_party()
    try:
        verified = verify_registration_response(
            credential=credential,
            expected_challenge=challenge,
            expected_rp_id=rp_id,
            expected_origin=origin,
            require_user_verification=True,
        )
    except Exception:
        logger.info("WebAuthn registration verification failed", exc_info=True)
        db.add(models.AdminAuditEvent(
            event_type="admin.passkey.register",
            entity_type="admin_passkey",
            admin_subject=subject,
            session_id=getattr(request.state, "admin_session_id", None),
            outcome="failure",
            created_at=_now(),
        ))
        db.commit()
        raise HTTPException(401, "Não foi possível validar esta Passkey.")
    credential_id = _b64encode(verified.credential_id)
    transports = credential.get("response", {}).get("transports", [])
    if not isinstance(transports, list):
        transports = []
    transports = [item for item in transports if item in {"usb", "nfc", "ble", "internal", "hybrid"}][:5]
    now = _now()
    item = models.AdminWebAuthnCredential(
        admin_subject=subject,
        credential_id=credential_id,
        public_key=_b64encode(verified.credential_public_key),
        sign_count=verified.sign_count,
        transports=transports,
        device_type=str(verified.credential_device_type),
        backed_up=bool(verified.credential_backed_up),
        label=label.strip(),
        created_at=now,
        last_used_at=None,
        revoked_at=None,
    )
    db.add(item)
    try:
        db.flush()
        db.add(models.AdminAuditEvent(
            event_type="admin.passkey.register",
            entity_type="admin_passkey",
            entity_id=item.id,
            admin_subject=subject,
            session_id=getattr(request.state, "admin_session_id", None),
            outcome="success",
            created_at=now,
        ))
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(409, "Esta Passkey já está registrada.")
    return {"status": "registered", "id": item.id, "label": item.label}


@router.post(
    "/passkeys/authentication/options",
    dependencies=[Depends(rate_limit("admin-passkey-auth-options", 10, 300))],
)
def passkey_authentication_options(db: Session = Depends(get_db)):
    rp_id, _ = _webauthn_relying_party()
    # Usernameless/discoverable credentials avoid revealing whether any passkeys exist.
    options = generate_authentication_options(
        rp_id=rp_id,
        user_verification=UserVerificationRequirement.REQUIRED,
    )
    challenge = bytes(options.challenge)
    now = _now()
    _cleanup_expired_challenges(db, now)
    db.add(models.AdminWebAuthnChallenge(
        challenge_digest=hashlib.sha256(challenge).hexdigest(),
        purpose="authentication",
        admin_subject=None,
        created_at=now,
        expires_at=now + CHALLENGE_TTL,
        consumed_at=None,
    ))
    db.commit()
    return {"options": json.loads(options_to_json(options))}


@router.post(
    "/passkeys/authentication/verify",
    dependencies=[Depends(rate_limit("admin-passkey-auth-verify", 10, 300))],
)
def passkey_authentication_verify(
    credential: dict,
    request: Request,
    db: Session = Depends(get_db),
):
    challenge = _challenge_from_client_data(credential, "webauthn.get")
    _consume_challenge(db, challenge, "authentication", None, _now())
    try:
        credential_id = credential.get("id")
        if not isinstance(credential_id, str):
            raise ValueError("Missing credential ID")
        item = db.query(models.AdminWebAuthnCredential).filter_by(
            credential_id=credential_id, revoked_at=None
        ).first()
        if item is None:
            raise ValueError("Unknown credential")
        user_handle = credential.get("response", {}).get("userHandle")
        mfa_credential = db.query(models.AdminMfaCredential).filter_by(
            admin_subject=item.admin_subject, enabled=True
        ).first()
        if mfa_credential is None or not mfa_credential.webauthn_user_handle:
            raise ValueError("Missing administrator WebAuthn handle")
        expected_user_handle = _b64decode(mfa_credential.webauthn_user_handle)
        if not user_handle or not secrets.compare_digest(_b64decode(user_handle), expected_user_handle):
            raise ValueError("Discoverable credential user handle mismatch")
        rp_id, origin = _webauthn_relying_party()
        verified = verify_authentication_response(
            credential=credential,
            expected_challenge=challenge,
            expected_rp_id=rp_id,
            expected_origin=origin,
            credential_public_key=_b64decode(item.public_key),
            credential_current_sign_count=item.sign_count,
            require_user_verification=True,
        )
    except Exception:
        logger.info("WebAuthn authentication verification failed", exc_info=True)
        db.rollback()
        db.add(models.AdminAuditEvent(
            event_type="admin.passkey.login",
            admin_subject=None,
            session_id=None,
            outcome="failure",
            created_at=_now(),
        ))
        db.commit()
        raise HTTPException(401, "Não foi possível autenticar com Passkey.")
    now = _now()
    subject = item.admin_subject
    expected_sign_count = item.sign_count
    updated = db.execute(
        update(models.AdminWebAuthnCredential)
        .where(
            models.AdminWebAuthnCredential.id == item.id,
            models.AdminWebAuthnCredential.revoked_at.is_(None),
            models.AdminWebAuthnCredential.sign_count == expected_sign_count,
        )
        .values(
            sign_count=verified.new_sign_count,
            device_type=str(verified.credential_device_type),
            backed_up=bool(verified.credential_backed_up),
            last_used_at=now,
        )
    )
    if updated.rowcount != 1:
        db.rollback()
        raise HTTPException(401, "Não foi possível autenticar com Passkey.")
    db.add(models.AdminAuditEvent(
        event_type="admin.passkey.login",
        admin_subject=subject,
        session_id=None,
        outcome="success",
        created_at=now,
    ))
    token = create_token(
        subject,
        db,
        auth_method="passkey",
        user_agent=request.headers.get("user-agent", ""),
    )
    return {"access_token": token, "token_type": "bearer", "administrator": subject}


@router.get("/passkeys", dependencies=[Depends(current_admin)])
def list_passkeys(subject: str = Depends(current_admin), db: Session = Depends(get_db)):
    items = db.query(models.AdminWebAuthnCredential).filter_by(
        admin_subject=subject, revoked_at=None
    ).order_by(models.AdminWebAuthnCredential.created_at.desc()).all()
    return [{
        "id": item.id,
        "label": item.label,
        "transports": item.transports or [],
        "device_type": item.device_type,
        "backed_up": item.backed_up,
        "created_at": item.created_at,
        "last_used_at": item.last_used_at,
    } for item in items]


@router.patch("/passkeys/{passkey_id}", dependencies=[Depends(current_admin)])
def rename_passkey(
    passkey_id: int,
    payload: PasskeyRename,
    request: Request,
    subject: str = Depends(current_admin),
    db: Session = Depends(get_db),
):
    item = db.query(models.AdminWebAuthnCredential).filter_by(
        id=passkey_id, admin_subject=subject, revoked_at=None
    ).first()
    if item is None:
        raise HTTPException(404, "Passkey não encontrada.")
    if not payload.label.strip():
        raise HTTPException(422, "O nome do dispositivo não pode ficar vazio.")
    item.label = payload.label.strip()
    _audit(db, request, "admin.passkey.rename", item.id)
    db.commit()
    return {"status": "renamed"}


@router.delete(
    "/passkeys/{passkey_id}",
    dependencies=[Depends(current_admin), Depends(rate_limit("admin-passkey-revoke", 5, 300))],
)
def revoke_passkey(
    passkey_id: int,
    payload: Reauthentication,
    request: Request,
    subject: str = Depends(current_admin),
    db: Session = Depends(get_db),
):
    _reauthenticate(subject, payload, db, _now())
    item = db.query(models.AdminWebAuthnCredential).filter_by(
        id=passkey_id, admin_subject=subject, revoked_at=None
    ).first()
    if item is None:
        raise HTTPException(404, "Passkey não encontrada.")
    item.revoked_at = _now()
    _audit(db, request, "admin.passkey.revoke", item.id)
    db.commit()
    return {"status": "revoked"}


@router.get("/sessions", dependencies=[Depends(current_admin)])
def list_sessions(
    request: Request,
    subject: str = Depends(current_admin),
    db: Session = Depends(get_db),
):
    current_id = getattr(request.state, "admin_session_id", None)
    items = db.query(models.AdminSession).filter_by(
        admin_subject=subject
    ).order_by(models.AdminSession.created_at.desc()).limit(100).all()
    return [{
        "id": item.id,
        "created_at": item.created_at,
        "last_seen_at": item.last_seen_at,
        "expires_at": item.expires_at,
        "revoked_at": item.revoked_at,
        "is_current": item.id == current_id,
        "auth_method": item.auth_method,
        "user_agent": item.user_agent,
    } for item in items]


@router.delete("/sessions/{session_id}", dependencies=[Depends(current_admin)])
def revoke_session(
    session_id: int,
    request: Request,
    subject: str = Depends(current_admin),
    db: Session = Depends(get_db),
):
    item = db.query(models.AdminSession).filter_by(
        id=session_id, admin_subject=subject, revoked_at=None
    ).first()
    if item is None:
        raise HTTPException(404, "Sessão não encontrada ou já encerrada.")
    item.revoked_at = _now()
    _audit(db, request, "admin.session.revoke", item.id)
    db.commit()
    return {"status": "revoked", "current": item.id == getattr(request.state, "admin_session_id", None)}


@router.post("/sessions/revoke-others", dependencies=[Depends(current_admin)])
def revoke_other_sessions(
    request: Request,
    subject: str = Depends(current_admin),
    db: Session = Depends(get_db),
):
    current_id = getattr(request.state, "admin_session_id", None)
    now = _now()
    result = db.query(models.AdminSession).filter(
        models.AdminSession.admin_subject == subject,
        models.AdminSession.id != current_id,
        models.AdminSession.revoked_at.is_(None),
    ).update({models.AdminSession.revoked_at: now}, synchronize_session=False)
    _audit(db, request, "admin.sessions.revoke_others")
    db.commit()
    return {"status": "revoked", "count": result}
