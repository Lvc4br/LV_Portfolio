# Backend security and production-readiness review

**Date:** 12 December 2026  
**Repository snapshot:** `5983ece92f603b7e664f1d02090bfddecc7dd0e4` (13 December 2026)
**Review type:** static source/configuration review; no live infrastructure access, migration execution, penetration test or production deployment.

## Executive summary

The backend source has a meaningful separation between the public API and the private Admin API, production configuration guards, role-specific database URLs, shared Redis rate limiting, revocable JWT sessions, TOTP MFA with one-time recovery codes, audit events and a private-ingest/public-publish model for GLB assets.

**It is not production-operational yet.** The backend is not deployed, OCI resources are not provisioned, and migrations `0004`–`0010` are not applied to the primary Neon database according to the last recorded state. No production backup/restore, OCI upload round-trip, public HTTPS contact test or admin SSH-tunnel test has been performed. Do not expose the Admin API or execute migrations as part of an ordinary deployment.

## 1. Controls confirmed in source/configuration

### Network and trust boundaries

- Public API and private Admin API are separate FastAPI applications/processes.
- Compose binds public API to host loopback `127.0.0.1:8000` and Admin API to `127.0.0.1:8001`.
- The Nginx example forwards only to port 8000; it has no Admin API upstream.
- Redis has no published host port and requires a password on the internal Compose network.
- Private Admin API disables docs, ReDoc and OpenAPI endpoints.
- The documented operator path for the Admin API is an SSH tunnel, not public DNS/firewall access.

### Database and runtime configuration

- Public API, Admin API and migration service receive separate database URLs.
- Production validation requires PostgreSQL, HTTPS-only explicit CORS origins, shared Redis and a direct non-pooler migration URL.
- Production AdminSettings rejects default username, missing Argon2 hash, development JWT secret, weak secret length, disabled MFA, invalid Fernet key and non-independent MFA/recovery secrets.
- The public API does not instantiate the AdminSettings object.
- Migration service is an explicit optional Compose profile; ordinary `docker compose up` does not run `alembic upgrade head`.

### Authentication and audit

- Password verification uses Argon2.
- JWT sessions have short expiry, persisted JTI digests and revocation checks.
- Logout revokes the persisted session.
- TOTP verification consumes a time step atomically to prevent replay.
- Recovery codes are HMAC-digested with a separate pepper and consumed once.
- Production requires MFA; a password-only login is rejected when MFA is required.
- Successful mutations create audit events in the same database transaction.
- Login and public contact have IP-based rate limits; model upload also has a rate limit.

### GLB and object storage

- Uploads stream to a temporary file with a configurable byte cap.
- The GLB parser checks the GLB 2.0 signature, JSON chunk, document version, chunk boundaries, embedded buffer and rejects external resource URIs.
- New versions remain in the private ingest bucket until an explicit activation step.
- Activation copies to the separate public bucket and verifies stored size and SHA-256 before updating the active DB record.
- Object inventory reconciliation is read-only and does not delete objects.

## 2. Operational blockers — must be resolved before production

| Priority | Blocker | Required evidence before closure |
|---|---|---|
| Critical | Backend has no confirmed production deployment | Public API HTTPS health/readiness, private Admin API reachable only by SSH tunnel, and firewall/proxy inspection |
| Critical | Migrations 0004–0009 are not applied to primary Neon | Reviewed SQL, verified backup, tested restore, migration plan and explicit approval for exact Neon branch/database |
| High | OCI VM, IAM, buckets, DNS, TLS, Nginx and firewall are not provisioned/verified | Infrastructure inventory, IAM policy review, bucket access tests and HTTPS smoke tests |
| High | Backup and restore are not proven | Encrypted backup artifact, restore into isolated database and documented RPO/RTO |
| High | Contact-message retention/deletion is not automated or operationally verified | Approved retention period, deletion workflow, audit evidence and privacy notice consistency |
| High | Legacy `portfolio_app` role still exists according to backend documentation | Confirm no legacy runtime uses it, inspect grants, then revoke/retire with rollback plan |
| High | Production MFA provisioning and recovery are not performed | Private admin environment configured, enrollment tested, recovery-code custody and rotation/recovery runbook |
| Medium | No end-to-end OCI upload/publish/render test | Upload a test GLB, verify private ingest, activate, verify checksum/public URL and load with Three.js |
| Medium | No GLB complexity budget beyond file-size/container checks | Define limits for meshes, vertices/triangles, texture dimensions/count and material count before public activation |
| Medium | IP-only anti-abuse controls may be insufficient for contact/login | Observe real traffic; consider CAPTCHA or additional abuse controls without collecting unnecessary personal data |
| Medium | Admin session/audit retention and cleanup policy are not defined | Retention schedule, cleanup job and audit immutability/backup policy |
| Medium | Admin identity is single-account/environment configured | Documented account recovery and key rotation; multi-user support only if required |

## 3. Migration chain review status

The repository documents the following primary Neon state:

- Applied: `0001_initial`, `0002_contact_consent`, `0003_autoincrement_ids`.
- Not applied: `0004_model_asset_metadata`, `0005_model_asset_versions`, `0006_model_asset_version_grants`, `0007_admin_sessions_and_audit`, `0008_admin_audit_entity`, `0009_admin_mfa_credentials`.

Static inspection confirms a linear Alembic dependency chain. Migration 0003 repairs missing PostgreSQL ID sequence defaults without replacing existing IDs. Migration 0004 adds model metadata; 0005 creates immutable version records and a single-active-version partial unique index; 0006 grants the private admin role access to version rows; 0007 adds revocable sessions and audit events; 0008 adds entity references; 0009 adds encrypted MFA credentials and one-time recovery-code digests with restricted grants.

This is not a migration approval. Before applying:
1. Inspect the actual Neon `alembic_version` and schema using read-only credentials.
2. Generate and verify a backup from the exact target branch/database.
3. Restore that backup into an isolated database and rehearse the upgrade.
4. Review role grants, sequence defaults and the 0009 MFA table/sequence permissions.
5. Prepare rollback/recovery instructions and maintenance window.
6. Obtain explicit authorization for the exact target and migration head.

No migration was run during this review.

## 4. Known safe operating sequence

1. Complete the infrastructure prerequisites in `backend/README.md` and the OCI deploy runbook.
2. Configure a private `.env` with mode `0600`; never place secrets in Vite variables, GitHub issues or frontend bundles.
3. Verify `portfolio_public`, `portfolio_admin`, `portfolio_owner` grants and retire the legacy role only after confirming no consumers.
4. Complete backup/restore rehearsal and obtain explicit approval for migrations 0004–0009.
5. Provision OCI buckets with private ingest and public read-only publication; do not enable public listing or public ingest.
6. Deploy only the public API through Nginx; keep Admin API bound to loopback and reachable through SSH tunnel.
7. Provision MFA privately and verify login, replay rejection, recovery-code consumption and logout revocation.
8. Test contact submission, data retention/deletion and public project/model reads over HTTPS.
9. Run an end-to-end GLB upload → private verification → activation → public URL → Three.js load.
10. Only then configure `VITE_API_BASE_URL` in the frontend production build.

## 5. Scope and limitations

This review inspected source files and committed configuration. It did not connect to Neon, OCI, Redis, Vercel production or any server. It did not inspect live role grants, secrets, firewall state, bucket policies, TLS certificates, backups or production logs. A static review cannot certify security or operational readiness.

No backend code, database schema, migrations, secrets, cloud resources, billing or deployment settings were changed.


## Read-only operational inspection — 13/12/2026

- Neon project `lv-portfolio-db` (`restless-pond-53230465`) was found. Its sole `main` branch (`br-still-queen-b6c41rus`) is `archived` since 2026-12-13 01:29 UTC, is default/primary and is not protected. The compute is suspended/idle since 2026-11-30; database `portfolio` and roles `portfolio_owner`, `portfolio_app`, `portfolio_admin`, and `portfolio_public` exist. No SQL query, unarchive, compute wake, role change, migration or billing action was performed. As a result, migration state cannot be independently queried in this pass; the documented 0001–0003 state remains unverified against a live connection.
- Vercel Production environment variable names (values not decrypted) are `VITE_NEXO_SITE_ID`, `VITE_NEXO_COLLECT_URL` and `VITE_SITE_URL`. `VITE_API_BASE_URL` is absent, confirming the frontend is not configured to consume the FastAPI backend in Production.
- Vercel runtime error aggregation returned no runtime errors in the last 24 hours. Error/fatal runtime-log query returned no entries in the last 30 minutes. This is limited to the available Hobby-plan retention and does not replace browser console/network QA.
- Vercel Security Review findings endpoint returned HTTP 404 for this project; no conclusion of zero security findings can be made from that endpoint.
- No production resources were resumed or modified. The archived Neon branch must not be unarchived or have compute awakened until cost/operational impact is reviewed and explicitly approved.


## 6. Operational evidence update — 13 December 2026

- Current `main`: `e972579993f96800756ff19e12445a572be876ae`; frontend CI #1231 and GitHub Pages #143 passed.
- Vercel Production is READY at `dpl_3UhmuBj2TFdJyDwozaxomy5vTCRF`, source SHA `09c6fad1a3f9f799fb7779a9d5284510f7c82be2`; differences to current main are documentation only.
- The Neon default branch is archived and compute suspended; `VITE_API_BASE_URL` is absent from Production environment. The public frontend is therefore not connected to the FastAPI deployment.
- No production API, Neon migration, OCI provisioning, Object Storage round-trip, or MFA deployment is confirmed. No infrastructure was changed.
- `main` branch protection remains disabled; security scanning endpoints were not available to this integration, so no clean-scan claim is made.


## 7. Latest verification — 13 December 2026

- Main `8c6ddb3a3efe59995b16c30f6f581c9bc0c12cae`; PR #137 added local HTTP smoke regression tests; PR #138 made network and timeout failures produce structured JSON checks. Both PR CI and post-merge frontend CI passed.
- Vercel Production `dpl_3UhmuBj2TFdJyDwozaxomy5vTCRF` source SHA `09c6fad1a3f9f799fb7779a9d5284510f7c82be2` differs only in docs/scripts/tests, not in the frontend application bundle.
- No backend production deployment, Neon migration, OCI provisioning, Object Storage round-trip or MFA deployment is confirmed.


## 8. Verification and smoke workflow update — 13 December 2026

- PR #137 added isolated local HTTP smoke tests; PR #138 added structured timeout/network failure handling; PR #139 documented the npm command; PR #140 added post-deployment Production trigger.
- Main CI post-merge #49173584234 passed. GitHub Pages post-PR #140 was still running at documentation time.
- No production backend deployment, Neon migration, OCI provisioning, Object Storage round-trip or MFA deployment is confirmed.


## 9. Python dependency security audit — 13 December 2026

- A primeira execução de `pip-audit` identificou 10 advisories em `cryptography 46.0.7`, `python-jose 3.5.0` e `ecdsa 0.19.2`.
- A remediação em PR #145 remove `python-jose` e o transitive `ecdsa`, substitui JWT por PyJWT com algoritmo HS256 explicitamente permitido, e atualiza `cryptography` para `>=50.0.2,<51` para compatibilidade com o OCI SDK atual.
- A revisão `da43fd4` passou por `pip-audit` com `No known vulnerabilities found`; a revisão seguinte também repetiu a auditoria sem advisories. Testes FastAPI/PostgreSQL continuam sendo executados na PR #145.
- Dependabot foi habilitado para o ecossistema `pip` em `/backend`, com atualizações semanais. Não houve deployment do backend nem mudança de secrets/infraestrutura.


## 10. Runtime image hardening — 13 December 2026

- `backend/Dockerfile` creates a dedicated unprivileged `app` user and switches to `USER app`; app code, Alembic config and migration files are copied with matching ownership.
- Runtime `requirements.txt` no longer installs `pytest` or `httpx2`; those are isolated in `requirements-dev.txt` and are used by CI/local development only.
- Backend CI audits the full development dependency set with `pip-audit`, runs tests with warnings treated as errors, validates Compose and builds the runtime image.
- These controls are source/configuration checks; they do not prove that the backend is deployed or operating in production.
