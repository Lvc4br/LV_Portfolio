import hashlib
import secrets
from datetime import datetime, timedelta, timezone
from fastapi import Depends, HTTPException, Request
from fastapi.security import OAuth2PasswordBearer
import jwt
from pwdlib import PasswordHash
from sqlalchemy.orm import Session
from .admin_core import admin_settings
from .db import get_db
from . import models

oauth2 = OAuth2PasswordBearer(tokenUrl="/api/v1/admin/token")
password_hash = PasswordHash.recommended()

def verify_admin(username: str, password: str) -> bool:
    if not secrets.compare_digest(username, admin_settings.admin_username) or not admin_settings.admin_password_hash:
        return False
    try:
        return password_hash.verify(password, admin_settings.admin_password_hash)
    except (ValueError, TypeError):
        return False

def _unauthorized():
    return HTTPException(401, "Token inválido, expirado ou revogado", headers={"WWW-Authenticate": "Bearer"})

def token_payload(token: str) -> dict:
    try:
        payload = jwt.decode(token, admin_settings.jwt_secret, algorithms=["HS256"])
        if (payload.get("sub") != admin_settings.admin_username or not isinstance(payload.get("jti"), str)
                or len(payload["jti"]) < 32 or not isinstance(payload.get("iat"), int)):
            raise ValueError("invalid claims")
        return payload
    except (jwt.InvalidTokenError, ValueError, TypeError):
        raise _unauthorized()

def create_token(username: str, db: Session, *, auth_method: str = "password_totp", user_agent: str = "") -> str:
    now = datetime.now(timezone.utc)
    expires = now + timedelta(minutes=admin_settings.jwt_expire_minutes)
    jti = secrets.token_urlsafe(32)
    session = models.AdminSession(jti_digest=hashlib.sha256(jti.encode()).hexdigest(),
        admin_subject=username, created_at=now, expires_at=expires, last_seen_at=now, auth_method=auth_method, user_agent=user_agent[:500])
    db.add(session)
    db.flush()
    db.add(models.AdminAuditEvent(event_type="admin.login", admin_subject=username,
        session_id=session.id, outcome="success", created_at=now))
    db.commit()
    return jwt.encode({"sub": username, "jti": jti, "iat": int(now.timestamp()), "exp": expires},
        admin_settings.jwt_secret, algorithm="HS256")

def current_admin(request: Request, token: str = Depends(oauth2), db: Session = Depends(get_db)):
    payload = token_payload(token)
    digest = hashlib.sha256(payload["jti"].encode()).hexdigest()
    session = db.query(models.AdminSession).filter_by(jti_digest=digest,
        admin_subject=payload["sub"], revoked_at=None).first()
    now = datetime.now(timezone.utc)
    if not session:
        raise _unauthorized()
    expiry = session.expires_at
    if expiry.tzinfo is None:
        expiry = expiry.replace(tzinfo=timezone.utc)
    if expiry <= now:
        raise _unauthorized()
    session.last_seen_at = now
    request.state.admin_subject = session.admin_subject
    request.state.admin_session_id = session.id
    db.commit()
    return payload["sub"]
