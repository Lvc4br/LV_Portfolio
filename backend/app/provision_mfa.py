"""Provision the private administrator MFA factor from a local trusted shell.

Run: python -m app.provision_mfa --output /secure/path/admin-mfa-bootstrap.json
The output file contains one-time enrollment material; protect and transfer it securely.
"""
import argparse
import json
import os
from datetime import datetime, timezone
from pathlib import Path

from sqlalchemy import select

from .core import admin_settings
from .db import SessionLocal
from . import models
from .mfa import (
    encrypt_totp_secret,
    generate_recovery_codes,
    generate_totp_secret,
    provisioning_uri,
    recovery_code_digest,
)


def main() -> int:
    parser = argparse.ArgumentParser(description="Provision MFA for the private portfolio administrator")
    parser.add_argument("--output", required=True, help="New local file path; must not already exist")
    args = parser.parse_args()

    if not admin_settings.admin_username.strip():
        parser.error("ADMIN_USERNAME is required")
    if not admin_settings.admin_mfa_encryption_key:
        parser.error("ADMIN_MFA_ENCRYPTION_KEY is required")
    if len(admin_settings.admin_mfa_recovery_pepper) < 32:
        parser.error("ADMIN_MFA_RECOVERY_PEPPER must contain at least 32 characters")

    output = Path(args.output).expanduser().resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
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
        "instructions": "Import the TOTP URI into an authenticator. Store recovery codes offline. This file contains secrets and must be deleted securely after backup.",
    }

    fd = None
    created_output = False
    db = SessionLocal()
    try:
        existing = db.execute(
            select(models.AdminMfaCredential).where(
                models.AdminMfaCredential.admin_subject == admin_settings.admin_username
            )
        ).scalar_one_or_none()
        if existing and existing.enabled:
            raise RuntimeError("MFA is already enabled for this administrator; use a separately audited recovery procedure")
        if existing:
            raise RuntimeError("A pending MFA credential already exists; do not overwrite it automatically")

        credential = models.AdminMfaCredential(
            admin_subject=admin_settings.admin_username,
            encrypted_secret=encrypted,
            enabled=True,
            last_totp_step=None,
            created_at=now,
            enabled_at=now,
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
    finally:
        db.close()

    print(f"MFA provisioned for the private administrator. Enrollment material saved with restrictive permissions: {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
