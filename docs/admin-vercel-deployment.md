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
- A configuração de runtime falha fechada quando ambiente, banco ou segredos obrigatórios não atendem aos requisitos de produção.
- `GET /admin/config.js` fornece API same-origin, `Cache-Control: no-store` e uploads desabilitados quando executado na Vercel.
- CI e Backend CI passaram no commit mais recente `a5caa1993b059320d59c0217e9e80adb4a485ed3`: [CI](https://github.com/Lvc4br/LV_Portfolio/actions/runs/51102580513) e [Backend CI](https://github.com/Lvc4br/LV_Portfolio/actions/runs/51102578948). A cobertura de regressão dos cabeçalhos em respostas normais, 401 e 404 foi introduzida e validada em `ca92656f8338c4b5747d4d148e1795b85141e6ed`. O smoke test de produção continua ignorado porque o ambiente não está operacional.
- Nenhuma variável secreta foi provisionada, nenhuma migration foi aplicada no Neon principal e nenhuma produção foi ativada nesta etapa.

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