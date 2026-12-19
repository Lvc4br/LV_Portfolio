# LV Digital Works — prontidão para finalização

Atualizado em 19/12/2026. Este documento diferencia código versionado, configuração externa e validação operacional. Um build `Ready` não prova que a API esteja saudável.

## Estado verificável

- **Site público:** publicado na Vercel; o deploy de frontend existe.
- **Backend:** FastAPI e rotas de contato/catálogo estão no repositório. O runtime público ainda precisa de smoke HTTP real com banco e persistência.
- **Rate limiting:** a PR #277 implementa contadores atômicos compartilhados no PostgreSQL, identificadores de cliente derivados por HMAC e sem Redis. CI do frontend/backend e integração PostgreSQL da PR foram reportados como aprovados. A migration `0011_postgres_rate_limits` não está aplicada no Neon principal.
- **Higiene do rate limiter:** commit `4c9a12a` limita o cleanup opportunístico a 500 registros expirados por transação para evitar DELETEs sem teto no banco compartilhado; validação de CI para esse commit ainda pendente.
- **Banco principal:** Alembic foi observado em `0003_autoincrement_ids`; revisions `0004–0011` ainda requerem backup restaurável, preflight e aprovação específica da janela antes da escrita.
- **Dashboard admin:** UI e API estão implementadas em código, mas a autenticação/MFA não está provisionada com credenciais de produção. `ADMIN_API_BASE_URL` do frontend precisa apontar para uma API isolada e validada; manter fail-closed enquanto ausente.
- **Contato:** manter `VITE_CONTACT_ENABLED=false` até confirmar API `/ready`, persistência PostgreSQL, rate limiting e teste ponta a ponta sem dados reais.
- **Mídia 3D/GLB:** upload e publicação real dependem de OCI/IAM/bucket e validação de CORS/Range/hash; não anunciar o fluxo como operacional antes do teste real.
- **Preview Vercel:** houve build-quota failures (`api-deployments-free-per-day`), portanto não solicitar upgrade nem contratação de plano sem aprovação. A PR #277 teve um Preview Ready reportado, mas isso não substitui o smoke test HTTP.

## Sequência de fechamento segura

1. Revisar e integrar as PRs de frontend em ordem de dependência, mantendo CI verde e evitando deploy de backend incompatível com o schema.
2. Obter backup lógico `pg_dump` fora do Git, verificar com `pg_restore --list`, realizar ensaio de restauração isolado e conferir drift/roles no alvo Neon.
3. Solicitar aprovação explícita para alvo e janela de migrations `0004–0011`; executar com role owner somente por operador controlado, nunca no startup de API.
4. Provisionar segredos do Admin API diretamente no ambiente de destino por meio do gerador local `backend/scripts/generate_admin_secrets.py`; não inserir credenciais no chat, issues, commits ou variáveis `VITE_*`.
5. Deploy separado da Admin API; configurar `ADMIN_API_BASE_URL` como origem pública não secreta no frontend, com CORS exato e MFA obrigatório.
6. Executar smoke tests HTTP de `/health`, `/ready`, CORS, contato em ambiente controlado, rate limit, login + TOTP/recovery, revogação/auditoria e isolamento entre API pública/admin.
7. Ativar formulário e dashboard somente após os testes passarem. Testar visual/responsividade e acessibilidade no navegador real.
8. Validar GLB em armazenamento real e Three.js; manter feature desativada até confirmar acesso e integridade.

## Não considerar concluído

- Migration no banco principal sem backup e aprovação.
- Dashboard autenticado com credenciais ainda não provisionadas.
- Formulário habilitado apenas porque o build foi publicado.
- Upload GLB em produção com teste de armazenamento simulado.
- QA visual, mobile, teclado/acessibilidade ou smoke HTTP sem evidência de execução.

## Bloqueios externos

A finalização integral exige ação segura do proprietário para secrets de produção e aprovação da janela de migration. A quota de deployments da Vercel é restrição de plano, não defeito de código. Não contratar serviços pagos nem alterar a proteção de dados para contornar esses bloqueios.