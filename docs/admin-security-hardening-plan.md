# Private administration security hardening

## Current controls (verified in branch)
- Admin credentials are compared using constant-time username comparison and a password-hash verifier.
- Admin access uses signed JWTs with a configured expiration.
- Admin token endpoint has a five-attempt/minute rate limit.
- Admin API is intended to remain private and is not routed through the public frontend proxy.
- Production configuration validates the password hash, username, JWT secret and expiration range.

## Gaps
- JWTs are not individually revocable until expiration.
- No persistent admin action audit trail.
- No MFA.
- No session inventory, session revocation or rotation.
- Authentication currently uses one configured administrator credential; there is no multi-user role model.

## Proposed implementation sequence (not yet implemented)
1. Introduce persistent admin sessions with unique session IDs, expiry, revoked-at and last-seen timestamps. Store only a digest of the session identifier; never persist bearer tokens.
2. Add session verification to the admin auth dependency and token endpoint; revoke sessions on logout and on credential rotation.
3. Add an audit record for successful and failed login, session revocation, project/model changes, upload, activation and message status changes. Do not log credentials, bearer tokens, message bodies, file contents or sensitive payloads.
4. Require TOTP MFA for the sole administrator, with recovery codes stored as salted hashes. Provide offline recovery procedure.
5. Add tests for expired/revoked session denial, session rotation, audit coverage and MFA enrollment/recovery.
6. Add admin UI only after the API/session design is tested. Access it via a private deployment/tunnel; never expose an admin login in the portfolio.

## Design constraints
- Do not create public routes for admin UI or API.
- No credential or token in frontend code, logs or Git.
- Apply schema migration only in a controlled, reviewed step; main Neon migration is not authorized yet.
- Use short session lifetime, secure storage and explicit recovery.
