# ADR 001 — Hospedagem do painel administrativo na Vercel com Neon

- **Status:** Accepted as the target architecture; production rollout remains blocked by the gates below.
- **Date:** 2026-12-21
- **Scope:** Private administrative dashboard and API for LV Digital Works.
- **Supersedes:** The private-host-only deployment direction in `admin-vercel-deployment.md` and `admin-security-hardening-plan.md`.

## Context

The project owner explicitly selected a same-origin deployment in which the administrative UI and FastAPI API run in the Vercel admin project, with Neon PostgreSQL as the persistent database. The dashboard is not linked or advertised from the public portfolio. The previous private-host-only policy conflicts with this requested target and must not silently block implementation.

A Vercel deployment is still internet-addressable infrastructure. A hidden URL is not an access control, and Vercel SSO is not a substitute for application authentication or authorization.

## Decision

1. **Hosting:** Use the dedicated Vercel project `luca-toniolo-admin-ui` for both the admin UI and FastAPI API. Serve both from the same origin; do not route admin endpoints through the public portfolio frontend or public API.
2. **Vercel access gate:** Keep Vercel SSO protection enabled for every deployment and alias. Never disable it as a shortcut. Confirm that production aliases and every route are covered before operational use.
3. **Application authentication:** Require a non-default admin username, Argon2id password hash, independent JWT signing secret, mandatory TOTP, encrypted TOTP secret, one-time recovery codes, revocable sessions, rate limiting and audit events. Vercel SSO is an outer access gate; application authentication remains mandatory.
4. **Database:** Use Neon PostgreSQL with a dedicated least-privilege runtime role. Do not use SQLite in production. Keep migration credentials separate from runtime credentials; run migrations only through a reviewed, explicitly authorized process with a verified backup and recovery plan.
5. **Frontend isolation:** The public portfolio build must continue excluding the admin dashboard and all admin secrets. The admin UI must use same-origin API requests and keep bearer tokens in memory only.
6. **Object storage:** Keep model uploads disabled on Vercel until durable object storage is configured and verified. Vercel's function filesystem is not durable storage.
7. **Secrets:** Configure secrets directly in the Vercel dashboard or another approved secret manager. Never put secret values in chat, source control, frontend variables, build output or logs.

## Security consequences and residual risks

- Vercel SSO adds an access boundary but does not make a public deployment equivalent to a private network or SSH-only host.
- The deployment must fail closed if production configuration is incomplete, MFA is not mandatory, PostgreSQL is absent, or required secrets are missing/weak.
- The dashboard's undisclosed URL is not a security control.
- Access to Vercel project settings, deployment logs, environment variables and the Neon project must be restricted to trusted operators and protected with strong account security.
- Validate SSO coverage for the production domain, preview deployments, aliases, static assets, API endpoints and redirects. If any route can bypass the SSO gate, do not enable the dashboard.
- Keep security headers, noindex directives, same-origin policy, rate limiting, audit logging and session revocation tests in place.

## Production rollout gates

The target architecture is accepted, but this ADR does **not** authorize production activation. Before changing Vercel settings or deploying the admin application:

- [ ] Review the complete environment-variable schema and configure values directly in Vercel; do not transmit secret values through chat.
- [ ] Verify Neon runtime role grants and connection behavior; do not apply pending migrations without a separately authorized migration window and verified backup.
- [ ] Change the admin Vercel project's Root Directory to `backend` only after the environment is ready.
- [ ] Confirm Vercel SSO protects all routes and production aliases.
- [ ] Verify production startup fails closed for missing secrets, non-PostgreSQL databases and disabled MFA.
- [ ] Run protected end-to-end checks for password + TOTP, recovery-code single use, replay rejection, session expiry/revocation, rate limits and audit events.
- [ ] Verify the public portfolio build contains no admin UI, routes or secrets.
- [ ] Keep uploads disabled until durable storage is configured and tested.
- [ ] Obtain explicit authorization before production deployment or any Neon schema migration.

## Current implementation status

- The dedicated Vercel admin project exists, has SSO protection enabled for all deployments, and is not live (`live: false`).
- The project currently has no environment variables configured; it is not operational.
- The latest deployment inspected (`dpl_541y6T5udKumRx7qijpigmf9Qpzq`, commit `78c0736`) is **not a valid admin preview**: its build log reports entrypoint `.` and runs the repository-root npm/Vite portfolio build. The admin project's Root Directory has therefore not yet been set to `backend`.
- The backend entrypoint configuration is internally consistent for the intended Root Directory: `backend/pyproject.toml` declares `app.admin_main:app`, and `backend/vercel.json` applies the function settings to `app/admin_main.py`. Do not change that function key merely because the separate `backend/api/index.py` wrapper exists; the custom pyproject entrypoint is the selected application entrypoint.
- Root Directory must remain unchanged until the environment schema is reviewed and the backend can start safely. The next valid preview must be built from `backend`, protected by SSO, and verified without enabling production.
- Main CI and Backend CI passed on code commit `0ae484aeaaceda33c1b4995e02306bec9d75c4c1`: [CI](https://github.com/Lvc4br/LV_Portfolio/actions/runs/51115526519) and [Backend CI](https://github.com/Lvc4br/LV_Portfolio/actions/runs/51115526448). The later commit `78c07366d2db7282d694c14ea9aa14e0ea49af1e` updates this ADR and the deployment runbook only; no application code changed. Production HTTP smoke remains skipped because the environment is not operational.
- The PR remains draft. No production deployment, Neon migration, or environment-variable change is authorized by this ADR.
