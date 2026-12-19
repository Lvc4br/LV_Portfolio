# Neon production migration runbook

Status reviewed: 2026-12-18

This runbook prepares the production schema upgrade from `0003_autoincrement_ids` to `0011_postgres_rate_limits`. It is an operator checklist, not an authorization to change the production database.

## Current deployment decision

Em 18/12/2026, o proprietário autorizou a API administrativa isolada a ser acessível pela internet, protegida por senha + MFA obrigatório. Isso não autoriza alterações no banco de produção. O admin será hospedado em um projeto Vercel separado; o projeto público permanece com a role `portfolio_public`. A autorização para migrations 0004–0011 continua pendente e deve ser solicitada separadamente depois da revisão do backup/restore.

## Verified production target

- Neon project: `restless-pond-53230465`
- Branch: `main` (`br-still-queen-b6c41rus`)
- Database: `portfolio`
- Schema: `public`
- Last read-only verification: `alembic_version.version_num = 0003_autoincrement_ids`
- Expected repository head after PR #277 is merged: `0011_postgres_rate_limits`

Do not substitute a development branch or another Neon project. Reconfirm the target and current revision immediately before any write operation.

## Upgrade contents and data impact

| Revision | Upgrade effect | Production considerations |
|---|---|---|
| `0004_model_asset_metadata` | Adds slug, description, category, tags, viewer config, size, checksum, processing status and created timestamp to `model_assets`; backfills slug as `model-<id>` and missing timestamps | Existing rows are updated. Slug becomes non-null and unique. Confirm no pre-existing slug column/data drift before upgrade. |
| `0005_model_asset_versions` | Creates `model_asset_versions`, constraints and indexes | New table; no existing model binaries are copied automatically. |
| `0006_model_asset_version_grants` | Grants version-table access to `portfolio_admin` if the role exists | Public runtime role receives no access. |
| `0007_admin_sessions_and_audit` | Creates admin session and audit tables and indexes; grants least-privilege access to `portfolio_admin` | New tables start empty. Audit events and sessions are persistent after rollout. |
| `0008_admin_audit_entity` | Adds nullable entity type/id columns and an index to audit events | Additive and nullable. |
| `0009_admin_mfa_credentials` | Creates encrypted MFA credential and recovery-code tables; revokes PUBLIC privileges and grants required access to `portfolio_admin` | New tables start empty. MFA is not provisioned by the migration; secrets must be configured separately on the server. |
| `0010_project_catalog_content` | Adds catalogue presentation/content fields to `projects`, backfills existing rows with safe empty/default values and creates area/status indexes | Adds nullable fields, then makes most required catalogue fields non-null. `video` and `code_sample` remain nullable. Review the backfill semantics and preserve a restorable backup before applying. |
| `0011_postgres_rate_limits` | Creates `rate_limit_buckets` with atomic fixed-window counters, expiry index and least-privilege grants for `portfolio_public` and `portfolio_admin` | Stores HMAC-derived client identifiers, not raw IP addresses. Both runtime roles need SELECT/INSERT/UPDATE/DELETE for atomic increments and opportunistic expiry cleanup. No external Redis service or account is required. |

Revisions 0004–0010 previously passed the ephemeral PostgreSQL CI upgrade, downgrade and reapply path. Revision 0011 is under review in PR #277; the final CI run must pass before it is considered validated. This evidence is CI-only and does not authorize production execution or replace a production backup and target preflight.

## Mandatory preflight

1. Obtain explicit approval for this exact target and maintenance window.
2. Confirm that the Neon project/branch/database above still resolve to the intended production environment.
3. Capture a fresh logical backup with `pg_dump --format=custom --no-owner --no-acl` using an authorized owner connection. Store it outside Git and verify the backup file is non-empty and readable with `pg_restore --list`.
4. Record the current Alembic revision and inspect the current `model_assets` columns/indexes. Stop if the database has schema drift or is not at `0003_autoincrement_ids`.
5. Confirm the three runtime/migration roles exist and that the migration connection uses `portfolio_owner`, never a runtime role.
6. Confirm the backend release and environment variables are ready, including a strong JWT secret, Argon2 admin hash, `ADMIN_MFA_REQUIRED=true`, MFA encryption key and recovery-code pepper. Rate limiting is stored in PostgreSQL; no Redis credential is required.
7. Ensure the deployment workflow checks the database head before starting API containers. Do not bypass that check.

## Apply procedure

Run only in a controlled operator session after approval and backup verification:

```bash
cd backend
alembic current
alembic upgrade head
alembic current --check-heads
alembic check
```

Use the production `MIGRATION_DATABASE_URL` for `portfolio_owner`. Never place the URL in command history, CI logs, chat, or a committed file. Do not run the migration from an API container.

After the upgrade, verify the revision is `0011_postgres_rate_limits`, inspect table/index presence, and verify that `portfolio_public` has no privileges on the admin MFA, sessions, or audit tables/sequences. Confirm `portfolio_admin` has only the intended privileges.

## Rollback and recovery

Do not treat `alembic downgrade` as the normal production rollback. Downgrades for revisions 0005, 0007 and 0009 drop version, session/audit and MFA tables, which destroys records created after the upgrade. If the upgrade fails or the application is incompatible:

1. Stop the deployment and prevent new writes.
2. Preserve logs and the backup.
3. Assess whether the migration transaction rolled back cleanly and inspect `alembic_version`.
4. Prefer a tested forward fix or a point-in-time/database restore plan over an unreviewed downgrade.
5. Resume service only after schema and application compatibility are verified.

## Post-migration release checks

- Confirm Alembic head is `0011_postgres_rate_limits`.
- Confirm runtime role separation and sequence/table grants.
- Configure `MIGRATION_DATABASE_URL` only for the controlled migration operator. In the public Vercel project, `DATABASE_URL` must use `portfolio_public`; in the separate admin Vercel project, `DATABASE_URL` must use `portfolio_admin`. Do not assume `PUBLIC_DATABASE_URL` or `ADMIN_DATABASE_URL` are read by the current SQLAlchemy runtime.
- Provision the administrator MFA credential through the documented two-phase enrollment flow; do not bypass MFA.
- Deploy the backend only after hosting, proxy, TLS, secrets and database checks are complete.
- Verify public `/ready`, public API behavior, and admin access through the isolated Vercel API with password + TOTP, exact-origin CORS, revocable sessions, audit events, PostgreSQL rate limiting and logs.
- Keep the Admin API private on OCI and never expose port 8001. The admin API is internet-reachable only in its separate Vercel project after all production security gates pass; never route admin paths through the public portfolio API.

## Explicitly not performed

As of this review, production remains at `0003_autoincrement_ids`. No production migration, data mutation, credential rotation, or backend deployment was performed by this runbook.
