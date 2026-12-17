"""Provision and activate private administrator MFA from a trusted local shell.

Initial enrollment:
  python -m app.provision_mfa --output /secure/path/admin-mfa-bootstrap.json

After importing the authenticator, prove possession and activate:
  python -m app.provision_mfa --activate-code 123456

The output file contains one-time enrollment material; protect it securely.
"""
import argparse
import json
import os
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import select

from .admin_core import admin_settings
from .db import SessionLocal
from . import models
from .mfa import (
    decrypt_totp_secret,
    encrypt_totp_secret,
    generate_recovery_codes,
    generate_totp_secret,
    provisioning_uri,
    recovery_code_digest,
    verify_totp,
)


def _validate_operational_secrets(parser):
    if not admin_settings.admin_username.strip():
        parser.error("ADMIN_USERNAME is required")
    if not admin_settings.admin_mfa_encryption_key:
        parser.error("ADMIN_MFA_ENCRYPTION_KEY is required")
    if len(admin_settings.admin_mfa_recovery_pepper) < 32:
        parser.error("ADMIN_MFA_RECOVERY_PEPPER must contain at least 32 characters")


def _activate(db, code: str) -> int:
    credential = db.execute(
        select(models.AdminMfaCredential).where(
            models.AdminMfaCredential.admin_subject == admin_settings.admin_username
        )
    ).scalar_one_or_none()
    if credential is None:
        raise RuntimeError("No pending MFA enrollment exists")
    if credential.enabled:
        raise RuntimeError("MFA is already enabled; use a separately audited recovery procedure")
    secret = decrypt_totp_secret(
        credential.encrypted_secret,
        admin_settings.admin_mfa_encryption_key,
    )
    now = datetime.now(timezone.utc)
    accepted_step = verify_totp(secret, code, now=int(now.timestamp()))
    if accepted_step is None:
        raise RuntimeError("Authenticator proof rejected; pending enrollment remains unchanged")
    credential.enabled = True
    credential.enabled_at = now
    credential.last_totp_step = accepted_step
    credential.updated_at = now
    # Force every pre-MFA or pre-rotation session to authenticate again with MFA.
    db.query(models.AdminSession).filter(
        models.AdminSession.admin_subject == admin_settings.admin_username,
        models.AdminSession.revoked_at.is_(None),
    ).update({models.AdminSession.revoked_at: now}, synchronize_session=False)
    db.add(models.AdminAuditEvent(
        event_type="admin.mfa.activate",
        admin_subject=admin_settings.admin_username,
        session_id=None,
        outcome="success",
        created_at=now,
    ))
    db.commit()
    print("MFA successfully activated for the private administrator.")
    return 0


def _provision(db, output: Path) -> int:
    now = datetime.now(timezone.utc)
    secret = generate_totp_secret()
    codes = generate_recovery_codes()
    encrypted = encrypt_totp_secret(secret, admin_settings.admin_mfa_encryption_key)
    payload = {
        "administrator": admin_settings.admin_username,
        "issuer": "LV Portfolio Admin",
        "totp_secret": secret,
        "provisioning_uri": provisioning_uri(secret, admin_settings.admin_username),
        "recovery_codes": codes,
        "created_at": now.isoformat(),
        "instructions": "Import the TOTP URI into an authenticator, then run the activation command with the current six-digit code. Store recovery codes offline. This file contains secrets.",
    }

    existing = db.execute(
        select(models.AdminMfaCredential).where(
            models.AdminMfaCredential.admin_subject == admin_settings.admin_username
        )
    ).scalar_one_or_none()
    if existing:
        raise RuntimeError("An MFA credential already exists; do not overwrite it automatically")

    credential = models.AdminMfaCredential(
        admin_subject=admin_settings.admin_username,
        encrypted_secret=encrypted,
        enabled=False,
        last_totp_step=None,
        created_at=now,
        enabled_at=None,
        updated_at=now,
    )
    db.add(credential)
    db.flush()
    for code in codes:
        db.add(models.AdminMfaRecoveryCode(
            credential_id=credential.id,
            code_digest=recovery_code_digest(code, admin_settings.admin_mfa_recovery_pepper),
            created_at=now,
            consumed_at=None,
        ))

    fd = None
    created_output = False
    try:
        flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL
        if hasattr(os, "O_NOFOLLOW"):
            flags |= os.O_NOFOLLOW
        fd = os.open(str(output), flags, 0o600)
        created_output = True
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            fd = None
            json.dump(payload, handle, ensure_ascii=False, indent=2)
            handle.write("\n")
            handle.flush()
            os.fsync(handle.fileno())
        db.commit()
    except Exception:
        db.rollback()
        if fd is not None:
            os.close(fd)
        if created_output:
            try:
                output.unlink()
            except FileNotFoundError:
                pass
        raise

    print(f"Pending MFA enrollment created. Enrollment material saved with restrictive permissions: {output}")
    return 0



def _rotate_recovery_codes(db, output: Path, code: str) -> int:
    """Rotate recovery codes after fresh proof of the currently enrolled TOTP factor."""
    credential = db.execute(
        select(models.AdminMfaCredential)
        .where(models.AdminMfaCredential.admin_subject == admin_settings.admin_username)
        .with_for_update()
    ).scalar_one_or_none()
    if credential is None or not credential.enabled:
        raise RuntimeError("An active MFA credential is required")
    secret = decrypt_totp_secret(
        credential.encrypted_secret,
        admin_settings.admin_mfa_encryption_key,
    )
    now = datetime.now(timezone.utc)
    accepted_step = verify_totp(secret, code, now=int(now.timestamp()))
    if accepted_step is None or (
        credential.last_totp_step is not None and accepted_step <= credential.last_totp_step
    ):
        raise RuntimeError("Fresh authenticator proof rejected")
    codes = generate_recovery_codes()
    payload = {
        "administrator": admin_settings.admin_username,
        "created_at": now.isoformat(),
        "recovery_codes": codes,
        "instructions": "These replace every previous recovery code. Store offline; this file contains one-time secrets.",
    }
    fd = None
    created_output = False
    try:
        flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL
        if hasattr(os, "O_NOFOLLOW"):
            flags |= os.O_NOFOLLOW
        fd = os.open(str(output), flags, 0o600)
        created_output = True
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            fd = None
            json.dump(payload, handle, ensure_ascii=False, indent=2)
            handle.write("\\n")
            handle.flush()
            os.fsync(handle.fileno())

        credential.last_totp_step = accepted_step
        credential.updated_at = now
        db.query(models.AdminMfaRecoveryCode).filter_by(
            credential_id=credential.id
        ).delete(synchronize_session=False)
        for recovery_code in codes:
            db.add(models.AdminMfaRecoveryCode(
                credential_id=credential.id,
                code_digest=recovery_code_digest(
                    recovery_code, admin_settings.admin_mfa_recovery_pepper
                ),
                created_at=now,
                consumed_at=None,
            ))
        db.query(models.AdminSession).filter(
            models.AdminSession.admin_subject == admin_settings.admin_username,
            models.AdminSession.revoked_at.is_(None),
        ).update({models.AdminSession.revoked_at: now}, synchronize_session=False)
        db.add(models.AdminAuditEvent(
            event_type="admin.mfa.recovery_codes.rotate",
            admin_subject=admin_settings.admin_username,
            session_id=None,
            outcome="success",
            created_at=now,
        ))
        db.commit()
    except Exception:
        db.rollback()
        if fd is not None:
            os.close(fd)
        if created_output:
            try:
                output.unlink()
            except FileNotFoundError:
                pass
        raise
    print(f"Recovery codes rotated. New one-time material saved: {output}")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Provision private administrator MFA")
    parser.add_argument("--output", help="New local file path for one-time enrollment material")
    parser.add_argument("--activate-code", help="Current six-digit authenticator code to activate pending enrollment")
    parser.add_argument("--rotate-recovery-codes", help="New local file path for replacement recovery codes")
    parser.add_argument("--totp-code", help="Fresh six-digit code proving possession of the active authenticator")
    args = parser.parse_args()
    _validate_operational_secrets(parser)

    if args.rotate_recovery_codes:
        if args.output or args.activate_code or not args.totp_code:
            parser.error("--rotate-recovery-codes requires --totp-code and cannot be combined with other actions")
    elif args.totp_code or bool(args.output) == bool(args.activate_code):
        parser.error("Provide --output, --activate-code, or --rotate-recovery-codes with --totp-code")

    db = SessionLocal()
    try:
        if args.rotate_recovery_codes:
            output = Path(args.rotate_recovery_codes).expanduser().resolve()
            output.parent.mkdir(parents=True, exist_ok=True)
            return _rotate_recovery_codes(db, output, args.totp_code)
        if args.activate_code:
            return _activate(db, args.activate_code)
        output = Path(args.output).expanduser().resolve()
        output.parent.mkdir(parents=True, exist_ok=True)
        return _provision(db, output)
    finally:
        db.close()


if __name__ == "__main__":
    raise SystemExit(main())
