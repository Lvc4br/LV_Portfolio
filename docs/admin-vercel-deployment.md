# Implantação do painel administrativo — Vercel + Neon

> **Fonte normativa:** [ADR 001 — Hospedagem Vercel + Neon](adr/001-admin-hosting-vercel-neon.md). Este runbook substitui as instruções históricas de host privado/SSH que ainda possam aparecer em documentos antigos. A arquitetura-alvo está aceita, mas **produção continua bloqueada** até todos os gates abaixo serem aprovados.

## Arquitetura vigente

- Projeto Vercel dedicado: `luca-toniolo-admin-ui`, com UI e FastAPI no mesmo domínio/origem.
- Neon PostgreSQL com role de runtime de privilégio mínimo; credenciais de migration separadas.
- Vercel SSO obrigatório em todos os deployments, aliases e rotas. SSO é uma camada adicional, nunca substitui senha + TOTP/recovery.
- O site público não incorpora o painel, endpoints administrativos nem segredos.
- Uploads de modelos permanecem desabilitados na Vercel até haver object storage durável validado.

## Estado conhecido na revisão de 22/12/2026

- A PR [#317](https://github.com/Lvc4br/LV_Portfolio/pull/317) permanece aberta em draft; não foi feito merge.
- Commit mais recente da branch: `0ae484aeaaceda33c1b4995e02306bec9d75c4c1`.
- CI passou no commit mais recente: [run 51115526519](https://github.com/Lvc4br/LV_Portfolio/actions/runs/51115526519). O build, lint, testes, auditoria, isolamento do painel no build público e testes de migração PostgreSQL concluíram com sucesso.
- Backend CI passou no commit mais recente: [run 51115526448](https://github.com/Lvc4br/LV_Portfolio/actions/runs/51115526448). Os testes de API com PostgreSQL, grants de runtime, migrações, auditoria de dependências, container administrativo e Docker Compose concluíram com sucesso.
- O projeto Vercel está com `live: false`, SSO habilitado para todos os deployments (`deploymentType: all`) e sem variáveis de ambiente configuradas (`envs: []`, `hiddenProductionEnvCount: 0`).
- A listagem de domínios confirmou apenas `luca-toniolo-admin-ui.vercel.app` como domínio anexado/verificado. Outros nomes que aparecem no resumo do projeto não foram confirmados na listagem de domínios; não os tratar como aliases ativos.
- O deployment mais recente inspecionado (`dpl_BjqJbyF7Xz5CdeATD3rksT2mr6u7`, commit `0ae484a`) está `READY`, mas é preview (`target: null`) e o log registra `entrypoint: .`, `npm run build` e `vite build` do portfólio público. **Não é um preview válido da aplicação administrativa.**
- `backend/pyproject.toml` define `app.admin_main:app` e `backend/vercel.json` configura `app/admin_main.py`; essa configuração de função é coerente. O bloqueio identificado é o Root Directory do projeto Vercel ainda apontar para a raiz do repositório, não uma incompatibilidade entre esses dois arquivos.
- A configuração de runtime falha fechada quando ambiente, banco ou segredos obrigatórios não atendem aos requisitos de produção. `GET /admin/config.js` fornece API same-origin, `Cache-Control: no-store` e uploads desabilitados quando executado na Vercel.
- Nenhuma variável secreta foi provisionada, nenhuma migration foi aplicada no Neon principal, nenhuma configuração do projeto Vercel foi alterada e nenhuma produção foi ativada nesta etapa.
- O smoke test de produção permanece ignorado porque o ambiente não está operacional.
## Variáveis de ambiente

Configurar diretamente no painel da Vercel ou em um secret manager aprovado. Nunca enviar valores pelo chat, commits, issues, logs ou variáveis frontend.

- `APP_ENV=production`
- `DATABASE_URL`: conexão PostgreSQL/Neon usando somente a role de runtime.
- `ADMIN_USERNAME`: identificador administrativo não padrão.
- `ADMIN_PASSWORD_HASH`: hash Argon2id; nunca senha em texto puro.
- `JWT_SECRET`: segredo independente e aleatório, com pelo menos 32 caracteres.
- `JWT_EXPIRE_MINUTES=20` (entre 5 e 60).
- `ADMIN_MFA_REQUIRED=true`.
- `ADMIN_MFA_ENCRYPTION_KEY`: chave Fernet exclusiva.
- `ADMIN_MFA_RECOVERY_PEPPER`: segredo independente, com pelo menos 32 caracteres.
- `CORS_ORIGINS`: somente origens HTTPS estritamente necessárias.

Não definir segredos administrativos em variáveis `VITE_*`, código do navegador ou build público.

## Gates obrigatórios antes da ativação

1. Revisar a matriz completa de variáveis e provisionar secrets diretamente na Vercel; conferir que nenhum segredo aparece em logs ou artefatos.
2. Confirmar grants da role Neon de runtime e separação da role de migration. Verificar backup restaurável, recuperação e rollback.
3. Não alterar o Root Directory para `backend` até que configuração, build e revisão estejam prontas.
4. Confirmar que Vercel SSO cobre domínio de produção, aliases, previews, assets estáticos, API e redirects; qualquer rota que contorne SSO bloqueia a ativação.
5. Testar startup fail-closed com configuração ausente/inválida, SQLite em produção e MFA desativado.
6. Executar E2E protegido: senha + TOTP, senha sem segundo fator rejeitada, replay TOTP rejeitado, recovery code de uso único, expiração e revogação de sessão, rate limit e auditoria.
7. Verificar que o build público não contém UI, rotas ou segredos administrativos.
8. Manter upload desabilitado até configurar e testar object storage persistente.
9. Obter autorização explícita antes de deploy de produção, alteração de configuração produtiva ou migration no Neon principal.

## Não fazer

- Não desativar Vercel SSO como atalho.
- Não usar URL escondida como controle de segurança.
- Não executar migrations automaticamente no startup.
- Não reutilizar credenciais de migration no runtime.
- Não habilitar uploads em filesystem efêmero.
- Não declarar o painel operacional apenas porque o deployment está `Ready`.

A aprovação para publicar a vitrine pública não autoriza ativar o painel administrativo.