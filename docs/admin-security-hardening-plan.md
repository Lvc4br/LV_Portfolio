> **Política substituída:** a diretriz private-only deste plano foi substituída pela [ADR 001 — Vercel + Neon](adr/001-admin-hosting-vercel-neon.md). O alvo é Vercel + Neon com SSO e autenticação própria obrigatórios. Os controles técnicos abaixo continuam válidos quando compatíveis; referências a host privado/SSH e proibição de secrets na Vercel são históricas e não são a arquitetura-alvo. Produção permanece bloqueada até cumprir os gates do ADR.\n\n# Private administration security hardening

## Current controls and production state — verified 20/12/2026
- Admin credentials use constant-time username comparison and a password-hash verifier; JWT sessions expire and are revocable.
- Admin login requires TOTP or a one-time recovery code in production; the endpoint is rate-limited to five attempts per minute.
- The administrative API and UI are **private-only**: loopback-bound services, internal Docker network, no public DNS/proxy/firewall for ports 8001 or 8082, and access through an SSH tunnel. A Vercel admin-api project still exists as residual configuration and remains SSO-protected; it is not an approved or operational dashboard host.
- The Neon main branch was read-only verified at `0011_postgres_rate_limits`; public-role catalog reads and least-privilege contact/admin table grants were checked on 20/12/2026.
- The public Vercel project has a production deployment READY. Runtime errors from an older deployment showed a missing `projects.number` column; after the main schema reached revision 0011, the Vercel error query for the latest hour returned no runtime error groups. External HTTP smoke verification remains pending.

## Remaining gaps
- No private OCI VM, SSH host, Docker runtime, Nginx/TLS, private admin-ui/admin-api deployment or SSH tunnel has been provisioned and verified.
- The Vercel admin-api project is residual, not the dashboard. Required private admin secrets are not provisioned on a private host; do not add them to the Vercel project.
- MFA enrollment, recovery-code custody and periodic recovery drills must be completed on the private host after provisioning.
- Authentication remains single-administrator; there is no multi-user or role model.
- There is no documented audit retention/partitioning policy or tamper-evident external audit sink.
- OCI Object Storage buckets, Dynamic Group, IAM policy and end-to-end GLB upload/publish validation remain pending.

## Security design decisions

### Persistent sessions
A session is a server-side record, not merely a JWT:
- `id`: opaque UUID primary key.
- `token_digest`: SHA-256 digest of a cryptographically random JWT `jti`; never store the bearer token or raw `jti`.
- `admin_subject`: configured administrator identifier.
- `created_at`, `expires_at`, `last_seen_at`, `revoked_at`.
- Optional bounded metadata: a truncated user-agent and a keyed hash of the client IP. Do not store full IP addresses by default.

JWT claims must include `sub`, `jti`, `iat`, and `exp`. Every protected admin request must verify the signature, subject, expiry, digest match, and that the corresponding session is neither revoked nor expired. A valid signature alone is insufficient.

Logout revokes the current session. Session revocation must be idempotent. Credential rotation must revoke every active session for the administrator. Do not silently extend expiry on activity; sliding sessions require a separately reviewed policy.

### Audit trail
Use append-only records with:
- event name from a fixed allowlist;
- actor subject and session ID (nullable for failed login);
- resource type and resource ID (nullable);
- UTC timestamp;
- request correlation ID;
- bounded, allowlisted metadata only.

Never record passwords, password hashes, JWTs, session digests, contact message bodies, email addresses, uploaded file contents, signed URLs, or environment values. Failed-login events should not persist the submitted username verbatim; use a fixed event and coarse outcome. Audit writes for privileged mutations must be committed in the same database transaction as the mutation where practical. Audit storage failure must fail closed for security-sensitive state changes rather than silently claim they were audited.

### MFA
TOTP enrollment must be a two-step process: generate a secret, require a valid first code, then activate MFA. Encrypt the TOTP secret at rest using a separately managed application key; do not store it in plaintext or in source control. Recovery codes must be high-entropy, shown once, stored only as salted password hashes, and consumed atomically. Require MFA at login before issuing an admin session. No bypass query parameter or permanent recovery token.

### Migration and rollout
1. Add session and audit tables in a new Alembic revision after `0006_model_asset_version_grants`.
2. Grant only the private runtime role the required table privileges; public role receives none. Migration owner remains separate.
3. Deploy schema in a reviewed maintenance step, then deploy code. Do not run migrations automatically on application startup.
4. Keep existing JWTs invalidated at cutover (short expiry alone is not a sufficient revocation guarantee).
5. Verify logout, revocation, expiry, audit atomicity, MFA recovery, and public-route isolation before enabling the private admin UI.

## Implementation sequence and status
1. **Implemented in branch:** persistent admin sessions, expiry, revocation and digest-only session identifiers (migration 0007).
2. **Implemented in branch:** session verification, logout revocation and session invalidation during MFA activation.
3. **Implemented in branch:** login/logout and transactional audit for project/model/version/message-status mutations (migrations 0007–0008).
4. **Implemented in branch:** mandatory TOTP MFA, one-time recovery codes and private two-phase enrollment CLI (migration 0009).
5. **Covered by automated tests and CI:** session revocation, audit events, MFA enrollment/recovery/replay and PostgreSQL role grants. Production schema rollout remains unauthorized.
6. **Implemented in repository, not approved for public hosting:** the noindex dashboard route at `/admin`, separate FastAPI admin application and private Compose topology. The current deployment policy is private-only: the panel is loopback-bound and reached by SSH tunnel; the public portfolio/API must not import, proxy or expose admin routes. Rate limiting uses PostgreSQL `rate_limit_buckets`, not Redis. The Vercel admin-api project is residual and SSO-protected, not an approved production dashboard. Private-host provisioning and MFA enrollment remain pending.

## Design constraints
- Never expose admin routes through the public portfolio API, public DNS, reverse proxy or firewall. Only the private panel may reach the admin API over the internal Docker network; operator access is through SSH tunnel.
- No credential or token in frontend code, logs or Git.
- Do not provision admin secrets in Vercel. Generate and store them only on the approved private host with file permissions 0600.
- The Neon main branch was verified at migration `0011_postgres_rate_limits` on 20/12/2026. Any future migration still requires a reviewed backup/recovery plan and explicit target authorization.
- Use short session lifetime, secure storage, TOTP and one-time recovery codes.


## Implementação iniciada — 2026-11-29

A primeira etapa de sessões persistidas foi implementada na branch `feat/backend-foundation`:

- Migration `0007_admin_sessions_and_audit` cria `admin_sessions` e `admin_audit_events`; ainda não aplicada no Neon principal.
- JWT administrativo agora inclui `sub`, `jti`, `iat` e `exp`; somente o SHA-256 do `jti` é persistido.
- Toda requisição administrativa consulta a sessão no banco e rejeita sessões ausentes, expiradas ou revogadas.
- `POST /api/v1/admin/logout` revoga a sessão atual.
- Login bem-sucedido e falho e logout geram eventos sem senha, token, nome de usuário submetido ou IP bruto.
- A role `portfolio_admin` recebe privilégios mínimos para operar sessões e inserir/consultar eventos; a API pública não recebe grants dessas tabelas.
- Testes adicionados para logout/revogação e auditoria de login inválido.

**Limites ainda existentes após esta etapa:** não há multiusuário/perfis, política de retenção/particionamento de auditoria nem proteção contra adulteração por um administrador com privilégios de banco. O login continua single-admin por segredo de ambiente. A auditoria de mutações de projetos/modelos ainda não foi integrada. A migration precisa passar CI e revisão antes de qualquer aplicação operacional.


## Auditoria transacional de mutações — 2026-11-29

Implementação adicionada à branch `feat/backend-foundation`:

- Migration `0008_admin_audit_entity` adiciona `entity_type` e `entity_id` opcionais e índice de consulta à tabela de auditoria.
- A dependência de autenticação disponibiliza o sujeito e o ID da sessão autenticada em `request.state`; nenhum token ou digest é exposto.
- Helper `_audit_mutation` adiciona o evento à mesma sessão SQLAlchemy da mutação. O `commit()` confirma ambos; rollback da transação descarta ambos.
- Eventos cobrem criação/edição/exclusão de projetos e modelos, criação/upload/ativação de versão e alteração de status de mensagem.
- Registros guardam apenas tipo/ID da entidade, ator, sessão, resultado e timestamp. Não guardam payload, email, corpo de mensagem, nome de arquivo, URL assinada ou conteúdo GLB.
- Teste automatizado verifica vínculo de ator/sessão e os eventos de projeto/modelo/versão.

A migration 0008 ainda não foi aplicada no Neon principal. O CI precisa validar a revisão e o teste novo antes de considerar a etapa aprovada.



## MFA/TOTP e recovery — 2026-11-29

Implementação adicionada à branch `feat/backend-foundation`:

- Migration `0009_admin_mfa_credentials` cria credencial TOTP criptografada e códigos de recuperação; permanece branch-only e não foi aplicada ao Neon principal.
- O segredo TOTP é criptografado com Fernet usando `ADMIN_MFA_ENCRYPTION_KEY`; a chave fica somente no ambiente do serviço privado `admin-api`.
- Códigos de recuperação são gerados uma única vez, persistidos como HMAC-SHA256 com pepper separado e consumidos atomicamente.
- Provisionamento em duas fases por CLI local: criar material de enrollment em arquivo exclusivo com permissões restritivas; comprovar posse com TOTP antes de ativar.
- Ativação registra auditoria e revoga todas as sessões administrativas existentes.
- Login exige senha mais exatamente um segundo fator (TOTP ou recovery code) antes de criar sessão; TOTP usado não pode ser reutilizado, inclusive o código usado na ativação.
- A configuração de produção exige MFA; não há rotas MFA na API pública.
- Testes cobrem criptografia, provisionamento, ativação, replay, recovery e isolamento de permissões.

A validação de TOTP replay e permissões PostgreSQL passou no Backend CI do commit `7a9ef3f`. A revisão posterior do validador GLB e os testes de comprimento/padding de buffers estão em nova execução de CI. Não considerar a migration ou o provisionamento operacionalmente aplicados até aprovação final e autorização explícita.
