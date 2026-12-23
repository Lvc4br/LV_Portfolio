# ADR 001 — Hospedagem do painel administrativo na Vercel com Neon

- **Status:** Accepted; configuração de produção preparada, ativação ainda bloqueada por migration e testes E2E.
- **Date:** 2026-12-21
- **Scope:** Painel administrativo e API do LV Digital Works.
- **Supersedes:** Direção histórica de hospedagem somente em host privado/SSH para o painel.

## Contexto

O proprietário escolheu UI administrativa e FastAPI no projeto Vercel dedicado `luca-toniolo-admin-ui`, com Neon PostgreSQL persistente. O painel não é incorporado à vitrine pública. A URL não divulgada não é controle de segurança; SSO Vercel e autenticação da aplicação são camadas distintas e ambas obrigatórias.

## Decisão

1. **Hospedagem:** Vercel dedicado `luca-toniolo-admin-ui`; UI e API FastAPI na mesma origem. Root Directory `backend`, framework Python, runtime Python 3.12 e Functions na região `gru1`.
2. **Acesso externo:** Vercel SSO obrigatório em todos os deployments e aliases. Nunca desativar como atalho.
3. **Autenticação da aplicação:** username não padrão, hash Argon2id, JWT independente, TOTP obrigatório, segredo TOTP cifrado, recovery codes de uso único, sessões revogáveis, rate limiting e auditoria. SSO não substitui esses controles.
4. **Banco:** Neon PostgreSQL com role runtime `portfolio_admin` de privilégio mínimo. A role owner/migration é separada e não deve estar no runtime. SQLite não é permitido em produção.
5. **Isolamento:** o build público não inclui UI, rotas ou segredos administrativos. O painel usa API same-origin e mantém bearer tokens apenas em memória.
6. **Mídia:** biblioteca de arquivos usa Vercel Blob privado para ingestão e Blob público para distribuição. Tokens são server-side; upload inicial usa delegação temporária restrita; publicação é executada no backend. O fluxo OCI legado de versões de modelos continua desabilitado na Vercel.
7. **Migrations:** nunca executar migrations no startup. Mudanças no Neon principal exigem backup/restauração verificados e autorização específica.
8. **Segredos:** provisionar diretamente na Vercel/secret manager; não colocar valores em chat, commits, frontend, logs ou artefatos.

## Consequências e riscos residuais

- SSO adiciona uma fronteira de acesso, mas não transforma um deployment público em rede privada.
- A aplicação deve falhar fechada se secrets, PostgreSQL ou MFA obrigatório estiverem ausentes/inválidos.
- O domínio administrativo e os aliases devem permanecer protegidos, incluindo assets, API, redirects e previews.
- Tokens Blob privados/públicos nunca devem aparecer em variáveis `VITE_*`, HTML, JavaScript do navegador ou logs.
- O limite preventivo de 850 MB somados aos stores é proteção contra ultrapassar a franquia Hobby de 1 GB, não garantia de custo zero se outros projetos da conta consumirem recursos.
- O fluxo de mídia não transcodifica vídeo. Range, reprodução, GLB, PDF/ZIP e reconciliação precisam de testes reais antes de ativar a biblioteca.

## Estado operacional verificado em 23/12/2026

- Projeto administrativo Vercel configurado com Root Directory `backend`, framework Python, Python 3.12, região `gru1` e SSO `deploymentType: all`.
- Projeto público e projeto administrativo permanecem `live: false`; nenhum deployment de produção foi executado.
- Preview administrativo `dpl_62J45ZHSRrxtQLzeahbvaAy2byjp` está READY no commit `f0908c3`; o head atual avançou depois desse preview e ainda precisa de preview próprio.
- Ambiente Production do painel possui `APP_ENV`, `DATABASE_URL` com role `portfolio_admin`, `ADMIN_USERNAME=lv-admin`, `ADMIN_PASSWORD_HASH` Argon2id, segredos JWT/MFA, `CORS_ORIGINS`, tokens Blob privado/público e limite preventivo de storage. Valores secretos não são registrados neste ADR.
- Stores `lv-portfolio-ingest` (private) e `lv-portfolio-public` (public) estão provisionados em `gru1`; token do store público é mantido somente no backend administrativo.
- A role `portfolio_admin` foi validada por leitura do catálogo de projetos; a role não consegue ler a tabela de controle de migrations, mantendo privilégio mínimo.
- Neon principal permanece em `0012_admin_passkeys_and_devices`. A migration `0013_project_media_library` passa em CI PostgreSQL, inclusive grants e downgrade/reapply, mas não foi aplicada em produção. Até a migration ser aprovada e aplicada, o painel detecta a ausência do schema e mantém uploads desabilitados.
- Frontend CI e Backend CI passaram no commit `17ba9d622a6ae9d47b04bda2b4f760c0ef868f19`. O commit seguinte `b10158e02e3bdb6b4fe121451a3727f2c54705ff` protege campos não relacionados à mídia contra sobrescrita durante sincronização do editor; a CI desse head ainda está pendente.
- Não houve merge da PR #321, migration no Neon principal ou deployment de produção.

## Gates de ativação

- [ ] CI completa no head final, incluindo lint, frontend/backend tests, PostgreSQL, downgrade/reapply, audits e container.
- [ ] Preview atual de ambos os projetos READY, com SSO obrigatório no painel.
- [ ] E2E protegido de senha + TOTP, recovery, replay, sessão, rate limit e auditoria.
- [ ] Backup restaurável e rollback validados antes da migration 0013.
- [ ] Aprovação específica para aplicar `0013_project_media_library` no Neon principal.
- [ ] E2E de upload, publicação, exclusão/retry, SHA-256, Range e isolamento público/rascunho.
- [ ] Aprovação explícita para merge e deployment de produção.

Este ADR aceita a arquitetura e documenta a configuração preparada; não autoriza por si só a migration nem a ativação de produção.
