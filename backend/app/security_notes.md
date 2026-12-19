# Security notes / pre-production checklist

## Trust boundaries

- [ ] Public portfolio: static presentation only; no administrator login, dashboard, token storage, or admin routes.
- [ ] Public API (`app.main:app`): public published-content reads and contact submission only.
- [ ] Private Admin API (`app.admin_main:app`): separate process on host loopback `127.0.0.1:8001`; never route it through the public Nginx virtual host or public DNS.
- [ ] Operator access to Admin API only through an authenticated SSH tunnel; never open TCP 8001 in the cloud firewall.
- [ ] Migration service: one-shot `migrate` container is the only service receiving `MIGRATION_DATABASE_URL` / `portfolio_owner`.
- [x] Migration mode validates the direct owner URL but does not require API-only CORS configuration or instantiate administrator settings.
- [x] Public API imports only public settings; administrator secrets are instantiated only by the private Admin API/provisioning CLI.
- [ ] Public API uses `portfolio_public`: SELECT projects/model assets and INSERT contact messages only.
- [ ] Verify all three integer primary keys have working sequence defaults; migration `0003_autoincrement_ids` repairs existing Neon tables without replacing existing IDs.
- [ ] Private Admin API uses `portfolio_admin`: CRUD on application tables, but no access to `alembic_version`.
- [ ] Retire the legacy broad `portfolio_app` role from application containers after dedicated roles are provisioned and verified.
- [ ] Public API container receives neither admin password hash/JWT secret nor migration database credentials.
- [ ] Admin API receives admin credentials/JWT secret but never migration database credentials.
- [x] Rate-limit counters are shared through PostgreSQL; no external Redis/cache service or credential is required.

## Production controls

- [ ] Change the default administrator credentials; store only an Argon2 password hash.
- [ ] Use a high-entropy JWT secret and secret manager/environment injection; rotate if exposed.
- [ ] TLS termination and exact HTTPS allowed origins.
- [x] Rate-limit contact (3/hour), admin login (5/minute) and model uploads (10/hour) with atomic PostgreSQL counters; never fall back to process memory.
- [ ] Consider CAPTCHA/anti-bot verification for public contact.
- [x] Implement TOTP MFA + one-time recovery codes for the private Admin API; production requires MFA and fails closed without a valid encrypted credential.
- [x] Revoke all existing administrator sessions when MFA is activated; TOTP steps and recovery codes are consumed atomically.
- [ ] Provision MFA in the private production environment only after migration 0009 is reviewed/applied with explicit authorization; implement a separately audited MFA rotation/recovery procedure.
- [ ] Add file upload validation, file size caps, MIME/extension checks, scanning and isolated storage before enabling upload.
- [ ] Maintain Alembic migrations, encrypted backups, and tested restore procedures.
- [ ] Keep ADMIN_MFA_ENCRYPTION_KEY and ADMIN_MFA_RECOVERY_PEPPER in the private admin-api environment only; never pass them to the public API or migration container.
- [ ] Maintain the privacy notice, retention process, and request/deletion workflow for contact messages.
- [ ] Review dependency updates and automated security checks.
- [ ] Keep debug docs disabled for the private Admin API and do not expose debug endpoints in production.
