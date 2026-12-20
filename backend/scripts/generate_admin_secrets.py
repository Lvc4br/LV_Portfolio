#!/usr/bin/env python3
"""Generate administrator production secrets locally without printing them."""
import os
import re
import secrets
from getpass import getpass
from pathlib import Path

from cryptography.fernet import Fernet
from pwdlib import PasswordHash


def main() -> int:
    username = input("ADMIN_USERNAME (não use 'admin'): ").strip()
    if len(username) < 3 or username.lower() == "admin" or not re.fullmatch(r"[A-Za-z0-9_.@-]+", username):
        raise SystemExit("Nome de usuário inválido: use ao menos 3 caracteres e não use 'admin'.")

    password = getpass("Senha administrativa (mínimo 14 caracteres): ")
    confirmation = getpass("Confirme a senha: ")
    if len(password) < 14:
        raise SystemExit("A senha precisa ter pelo menos 14 caracteres.")
    if password != confirmation:
        raise SystemExit("As senhas não coincidem.")

    password_hash = PasswordHash.recommended().hash(password)
    values = {
        "APP_ENV": "production",
        "ADMIN_USERNAME": username,
        "ADMIN_PASSWORD_HASH": password_hash,
        "JWT_SECRET": secrets.token_urlsafe(48),
        "JWT_EXPIRE_MINUTES": "20",
        "ADMIN_MFA_REQUIRED": "true",
        "ADMIN_MFA_ENCRYPTION_KEY": Fernet.generate_key().decode("ascii"),
        "ADMIN_MFA_RECOVERY_PEPPER": secrets.token_urlsafe(48),
        "CORS_ORIGINS": "https://luca-toniolo-admin-api.vercel.app",
    }

    output = Path(".env.admin.generated")
    flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL
    descriptor = os.open(output, flags, 0o600)
    with os.fdopen(descriptor, "w", encoding="utf-8") as handle:
        for key, value in values.items():
            handle.write(f"{key}={value}\n")

    try:
        os.chmod(output, 0o600)
    except OSError:
        output.unlink(missing_ok=True)
        raise

    print(f"Arquivo secreto criado com permissões 0600: {output.resolve()}")
    print("Copie os valores para as variáveis Production do projeto Vercel da Admin API.")
    print("Não envie o arquivo por chat, não o versione e não o compartilhe.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
