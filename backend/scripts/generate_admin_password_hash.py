#!/usr/bin/env python3
"""Generate an Argon2id hash for ADMIN_PASSWORD_HASH without exposing the password.

Run locally from the backend directory. The password is read with terminal
echo disabled and is never written to disk or printed.
"""
from __future__ import annotations

import getpass
import sys

from pwdlib import PasswordHash


def main() -> int:
    password = getpass.getpass("Nova senha administrativa: ")
    confirmation = getpass.getpass("Confirme a senha: ")
    if not password or password != confirmation:
        print("As senhas estão vazias ou não coincidem.", file=sys.stderr)
        return 2
    if len(password) < 14:
        print("Use pelo menos 14 caracteres.", file=sys.stderr)
        return 2
    print(PasswordHash.recommended().hash(password))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
