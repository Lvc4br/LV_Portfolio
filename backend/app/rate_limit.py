"""Database-backed, cross-instance rate limiting without an external cache service.

Counters are atomically incremented in PostgreSQL. Client addresses are HMACed
before storage; raw IP addresses are never persisted.
"""
import hashlib
import hmac
import secrets
import time

from fastapi import Depends, HTTPException, Request
from sqlalchemy import delete, select, tuple_
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.dialects.sqlite import insert as sqlite_insert
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

from .core import settings
from .db import get_db
from .models import RateLimitBucket


def rate_limit(scope: str, limit: int, window_seconds: int):
    if not scope or limit < 1 or window_seconds < 1:
        raise ValueError("A rate-limit scope, positive limit, and positive window are required")

    def enforce(request: Request, db: Session = Depends(get_db)) -> None:
        # Vercel terminates the public connection and supplies X-Forwarded-For.
        # For local/direct development, fall back to the ASGI client address.
        client_ip = (request.headers.get("x-real-ip") or "").strip()
        if not client_ip:
            # Vercel documents X-Forwarded-For as its edge-observed client IP
            # and overwrites the incoming value to prevent spoofing.
            forwarded = request.headers.get("x-forwarded-for", "")
            client_ip = forwarded.split(",", 1)[0].strip() if forwarded else ""
        if not client_ip and request.client:
            client_ip = request.client.host
        if not client_ip:
            raise HTTPException(status_code=503, detail="Client identity unavailable")

        # Derive a stable per-database key without adding another secret to deploy.
        hmac_key = hashlib.sha256(settings.database_url.encode("utf-8")).digest()
        client_key = hmac.new(hmac_key, client_ip.encode("utf-8"), hashlib.sha256).hexdigest()
        now = int(time.time())
        window_start = now // window_seconds
        dialect = db.get_bind().dialect.name
        insert = pg_insert if dialect == "postgresql" else sqlite_insert if dialect == "sqlite" else None
        if insert is None:
            raise HTTPException(status_code=503, detail="Rate limiting database is unsupported")

        statement = (
            insert(RateLimitBucket)
            .values(
                scope=scope,
                client_key=client_key,
                window_start=window_start,
                hits=1,
                expires_at=(window_start + 1) * window_seconds,
            )
            .on_conflict_do_update(
                index_elements=[
                    RateLimitBucket.scope,
                    RateLimitBucket.client_key,
                    RateLimitBucket.window_start,
                ],
                set_={"hits": RateLimitBucket.hits + 1},
                where=RateLimitBucket.hits < limit,
            )
            .returning(RateLimitBucket.hits)
        )

        try:
            accepted_count = db.execute(statement).scalar_one_or_none()
            if accepted_count is None:
                db.rollback()
                retry_after = max(1, window_seconds - (now % window_seconds))
                raise HTTPException(
                    status_code=429,
                    detail="Limite de requisições excedido. Tente novamente mais tarde.",
                    headers={"Retry-After": str(retry_after)},
                )
            db.commit()
        except HTTPException:
            raise
        except SQLAlchemyError:
            db.rollback()
            # Fail closed: never silently disable abuse protection if PostgreSQL fails.
            raise HTTPException(status_code=503, detail="Rate limiting temporarily unavailable")

        # Opportunistic cleanup deletes at most 500 expired buckets per pass.
        # A hard cap avoids a large DELETE transaction on a busy shared database.
        if secrets.randbelow(100) == 0:
            try:
                expired_keys = (
                    select(
                        RateLimitBucket.scope,
                        RateLimitBucket.client_key,
                        RateLimitBucket.window_start,
                    )
                    .where(RateLimitBucket.expires_at < now - 3600)
                    .limit(500)
                )
                db.execute(
                    delete(RateLimitBucket).where(
                        tuple_(
                            RateLimitBucket.scope,
                            RateLimitBucket.client_key,
                            RateLimitBucket.window_start,
                        ).in_(expired_keys)
                    )
                )
                db.commit()
            except SQLAlchemyError:
                db.rollback()

    return enforce
