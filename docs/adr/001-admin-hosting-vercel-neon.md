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

- The Vercel admin project exists and SSO protection is enabled for all deployments.
- The project has no production environment variables configured; it is not operational.
- The latest PR adds fail-closed production configuration checks and disables uploads on Vercel.
- Main CI and Backend CI passed on the latest documentation commit `a5caa1993b059320d59c0217e9e80adb4a485ed3`: [CI](https://github.com/Lvc4br/LV_Portfolio/actions/runs/51102580513) and [Backend CI](https://github.com/Lvc4br/LV_Portfolio/actions/runs/51102578948). The underlying security-header regression coverage was added and validated on `ca92656f8338c4b5747d4d148e1795b85141e6ed`. Production smoke remains skipped because the environment is not operational.
- The PR is still draft. Production smoke was skipped; no production readiness claim is made.
