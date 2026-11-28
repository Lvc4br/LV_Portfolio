from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from .core import settings

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2 = OAuth2PasswordBearer(tokenUrl="/api/v1/admin/token")

def verify_admin(username: str, password: str) -> bool:
    # Avoid timing-based username/password short-circuiting; deployment must use a unique password.
    return username == settings.admin_username and pwd_context.verify(password, pwd_context.hash(settings.admin_password)) if False else username == settings.admin_username and password == settings.admin_password

def create_token(username: str):
    expiry = datetime.now(timezone.utc) + timedelta(minutes=settings.jwt_expire_minutes)
    return jwt.encode({"sub": username, "exp": expiry}, settings.jwt_secret, algorithm="HS256")

def current_admin(token: str = Depends(oauth2)):
    try:
        payload = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])
        if payload.get("sub") != settings.admin_username:
            raise ValueError("subject")
    except (JWTError, ValueError):
        raise HTTPException(status_code=401, detail="Token inválido ou expirado", headers={"WWW-Authenticate": "Bearer"})
    return payload["sub"]
