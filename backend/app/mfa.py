"""Cryptographic primitives for private administrator MFA.

No HTTP routes or password-only fallback are implemented in this module.
"""
import hashlib
import hmac
import secrets
from cryptography.fernet import Fernet, InvalidToken
import pyotp


def _fernet(key: str) -> Fernet:
    try:
        return Fernet(key.encode("ascii"))
    except (ValueError, UnicodeEncodeError) as exc:
        raise RuntimeError("ADMIN_MFA_ENCRYPTION_KEY is missing or invalid") from exc


def generate_totp_secret() -> str:
    return pyotp.random_base32()


def encrypt_totp_secret(secret: str, key: str) -> str:
    return _fernet(key).encrypt(secret.encode("ascii")).decode("ascii")


def decrypt_totp_secret(ciphertext: str, key: str) -> str:
    try:
        return _fernet(key).decrypt(ciphertext.encode("ascii")).decode("ascii")
    except (InvalidToken, UnicodeEncodeError, ValueError) as exc:
        raise RuntimeError("Unable to decrypt administrator MFA credential") from exc


def provisioning_uri(secret: str, username: str, issuer: str = "LV Portfolio Admin") -> str:
    return pyotp.TOTP(secret).provisioning_uri(name=username, issuer_name=issuer)


def verify_totp(secret: str, code: str, now: int | None = None) -> int | None:
    """Return accepted time-step, with a narrow +/- one-step clock-skew window."""
    if not code or len(code) != 6 or not code.isdigit():
        return None
    totp = pyotp.TOTP(secret)
    timestamp = now
    for offset in (0, -1, 1):
        candidate_time = None if timestamp is None else timestamp + offset * totp.interval
        if totp.verify(code, for_time=candidate_time, valid_window=0):
            current = int((timestamp if timestamp is not None else __import__("time").time()) // totp.interval)
            return current + offset
    return None


def generate_recovery_codes(count: int = 10) -> list[str]:
    if count < 1 or count > 20:
        raise ValueError("Recovery code count must be between 1 and 20")
    return [secrets.token_hex(5).upper() for _ in range(count)]


def recovery_code_digest(code: str, pepper: str) -> str:
    normalized = "".join(ch for ch in code.upper() if ch in "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ")
    return hmac.new(pepper.encode("utf-8"), normalized.encode("ascii"), hashlib.sha256).hexdigest()
