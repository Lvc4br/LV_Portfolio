import time

import pyotp
import pytest

from app.mfa import (
    decrypt_totp_secret,
    encrypt_totp_secret,
    generate_recovery_codes,
    generate_totp_secret,
    recovery_code_digest,
    verify_totp,
)


def test_totp_secret_is_encrypted_and_round_trips():
    secret = generate_totp_secret()
    key = __import__("cryptography.fernet", fromlist=["Fernet"]).Fernet.generate_key().decode()
    encrypted = encrypt_totp_secret(secret, key)
    assert encrypted != secret
    assert decrypt_totp_secret(encrypted, key) == secret


def test_totp_ciphertext_cannot_be_decrypted_with_another_key():
    from cryptography.fernet import Fernet

    secret = generate_totp_secret()
    encrypted = encrypt_totp_secret(secret, Fernet.generate_key().decode())
    with pytest.raises(RuntimeError):
        decrypt_totp_secret(encrypted, Fernet.generate_key().decode())


def test_totp_verification_accepts_current_step_and_rejects_invalid_code():
    secret = generate_totp_secret()
    timestamp = int(time.time())
    step = timestamp // 30
    code = pyotp.TOTP(secret).at(timestamp)
    assert verify_totp(secret, code, now=timestamp) == step
    assert verify_totp(secret, "00000", now=timestamp) is None
    assert verify_totp(secret, "abcdef", now=timestamp) is None


def test_totp_verification_accepts_only_narrow_clock_skew():
    secret = generate_totp_secret()
    timestamp = int(time.time())
    previous_code = pyotp.TOTP(secret).at(timestamp - 30)
    assert verify_totp(secret, previous_code, now=timestamp) == timestamp // 30 - 1


def test_recovery_codes_are_random_and_stored_as_peppered_digests():
    codes = generate_recovery_codes()
    assert len(codes) == 10
    assert len(set(codes)) == 10
    pepper = "test-only-recovery-pepper"
    digest = recovery_code_digest(codes[0], pepper)
    assert digest != codes[0]
    assert recovery_code_digest(codes[0].lower(), pepper) == digest
    assert recovery_code_digest(codes[0], "different-pepper") != digest


def test_recovery_code_count_is_bounded():
    with pytest.raises(ValueError):
        generate_recovery_codes(0)
    with pytest.raises(ValueError):
        generate_recovery_codes(21)
