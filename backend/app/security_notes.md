# Security notes / pre-production checklist

- [ ] Change the default administrator credentials.
- [ ] Use a high-entropy JWT secret and secret manager/environment injection.
- [ ] Replace SQLite with PostgreSQL and run migrations.
- [ ] TLS termination and strict allowed origins.
- [ ] Rate-limit contact and login routes.
- [ ] Consider CAPTCHA/anti-bot verification for public contact.
- [ ] Use session/token expiry, refresh strategy, and admin MFA for production.
- [ ] Add file upload validation, file size caps, MIME/extension checks, scanning and isolated storage before enabling upload.
- [ ] Add migrations (Alembic), backups and restore tests.
- [ ] Privacy policy, retention policy, and deletion process for messages.
- [ ] Review dependency updates and automated security checks.
- [ ] Do not expose admin routes or debug docs unintentionally; restrict Swagger in production if desired.
