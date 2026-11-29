import secrets
from datetime import datetime, timedelta, timezone

from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from pwdlib import PasswordHash

from .core import settings

oauth2 = OAuth2PasswordBearer(tokenUrl="/api/v1/admin/token")
password_hash = PasswordHash.recommended()


def verify_admin(username: str, password: str) -> bool:
    if not secrets.compare_digest(username, settings.admin_username) or not settings.admin_password_hash:
        return False
    try:
        return password_hash.verify(password, settings.admin_password_hash)
    except (ValueError, TypeError):
        return False


def create_token(username: str) -> str:
    expiry = datetime.now(timezone.utc) + timedelta(minutes=settings.jwt_expire_minutes)
    return jwt.encode(
        {"sub": username, "exp": expiry},
        settings.jwt_secret,
        algorithm="HS256",
    )


def current_admin(token: str = Depends(oauth2)):
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
        subject = payload.get("sub")
        if not isinstance(subject, str) or subject != settings.admin_username:
            raise ValueError("invalid subject")
    except (JWTError, ValueError):
        raise HTTPException(
            status_code=401,
            detail="Token inválido ou expirado",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return subject
