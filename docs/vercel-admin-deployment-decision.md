# Vercel deployment decision — private administration

## Selected deployment shape

The administrator dashboard is deployed as a **separate Vercel project** named `luca-toniolo-admin-ui`, with the project Root Directory set to `backend/`. The project's Vercel Authentication (SSO) protection must remain enabled for **all deployment targets**. The public portfolio project must never import or route to this app.

The private FastAPI application is `app.admin_main:app` (configured by `backend/pyproject.toml`). It serves the dashboard at `/admin/` and the administrative endpoints on the same origin. The canonical UI files are `backend/admin-ui/**`; they are bundled as runtime files, not copied into the public portfolio's static output. The dashboard additionally authenticates the administrator using its own password + TOTP/recovery-code flow, revocable short-lived JWT sessions, and database-backed authorization. Vercel SSO is an outer access gate, not a substitute for application authentication/MFA.

## Secret boundary

The browser may receive only static UI assets and the authenticated user's short-lived bearer token held in tab memory. It must never receive database URLs, password hashes, JWT signing keys, TOTP encryption keys, recovery-code peppers, or cloud-storage credentials.

Server-side Vercel Production environment variables are an approved secret-injection boundary for this isolated, SSO-protected project. Provision only the dedicated `portfolio_admin` runtime database URL and required application secrets. Do not provision the migration-owner URL or public API credentials in this project. Secrets must not be committed, echoed into logs, placed in client-prefixed variables, or embedded in static configuration.

## Production guardrails

- Keep SSO enabled for every deployment target; do not create protection bypasses for the dashboard.
- Preserve application password + TOTP/recovery MFA and server-side session revocation.
- Keep the public portfolio project and its build output free of dashboard files and administrator configuration.
- Disable GLB upload in this Vercel deployment until direct-to-private-object-storage upload is implemented and validated. The existing serverless multipart upload is not an approved production path.
- Disable/avoid interactive OpenAPI docs and keep health/readiness endpoints minimal; SSO protection applies at the Vercel project edge.
- Do not run Alembic migrations automatically on deployment or startup. Schema changes require a reviewed recoverable backup and explicit authorization.
- Enrollment must be confirmed as enabled in the database before accepting the dashboard as operational; do not re-run one-time enrollment blindly.

## Status and outstanding prerequisites

This decision records the intended Vercel-hosted shape; it does **not** claim a working production dashboard.

The project SSO setting was verified enabled for all deployment targets. The current Vercel project environment-variable listing returned no variables, so the private FastAPI runtime is not provisioned. Before production activation, configure the Root Directory as `backend/`, provision the required server-side variables through Vercel's protected environment settings, deploy, and verify the SSO gate, `/admin/` assets, readiness, password + TOTP login, session revocation, and DB-backed operations. Do not disclose secrets or one-time MFA material in chat.

The private OCI/Compose topology remains an alternate deployment option; it is not the active target for this Vercel project.
