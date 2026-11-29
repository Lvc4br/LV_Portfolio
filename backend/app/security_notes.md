# Security notes / pre-production checklist

## Trust boundaries

- [ ] Public portfolio: static presentation only; no administrator login, dashboard, token storage, or admin routes.
- [ ] Public API (`app.main:app`): public published-content reads and contact submission only.
- [ ] Private Admin API (`app.admin_main:app`): separate process on host loopback `127.0.0.1:8001`; never route it through the public Nginx virtual host or public DNS.
- [ ] Operator access to Admin API only through an authenticated SSH tunnel; never open TCP 8001 in the cloud firewall.
- [ ] Migration service: one-shot `migrate` container is the only service receiving `MIGRATION_DATABASE_URL` / `portfolio_owner`.
- [ ] Public API uses `portfolio_public`: SELECT projects/model assets and INSERT contact messages only.
- [ ] Verify all three integer primary keys have working sequence defaults; migration `0003_autoincrement_ids` repairs existing Neon tables without replacing existing IDs.
- [ ] Private Admin API uses `portfolio_admin`: CRUD on application tables, but no access to `alembic_version`.
- [ ] Retire the legacy broad `portfolio_app` role from application containers after dedicated roles are provisioned and verified.
- [ ] Public API container receives neither admin password hash/JWT secret nor migration database credentials.
- [ ] Admin API receives admin credentials/JWT secret but never migration database credentials.
- [ ] Redis is private to the Compose network and password-protected; never expose TCP 6379 publicly.

## Production controls

- [ ] Change the default administrator credentials; store only an Argon2 password hash.
- [ ] Use a high-entropy JWT secret and secret manager/environment injection; rotate if exposed.
- [ ] TLS termination and exact HTTPS allowed origins.
- [ ] Rate-limit contact and login routes with shared Redis.
- [ ] Consider CAPTCHA/anti-bot verification for public contact.
- [ ] Add admin MFA, session revocation/rotation, and a stronger credential lifecycle before long-term operation.
- [ ] Add file upload validation, file size caps, MIME/extension checks, scanning and isolated storage before enabling upload.
- [ ] Maintain Alembic migrations, encrypted backups, and tested restore procedures.
- [ ] Maintain the privacy notice, retention process, and request/deletion workflow for contact messages.
- [ ] Review dependency updates and automated security checks.
- [ ] Keep debug docs disabled for the private Admin API and do not expose debug endpoints in production.
