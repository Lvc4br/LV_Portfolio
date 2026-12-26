# Implantação do painel administrativo — Vercel + Neon

> **Fonte normativa:** [ADR 001 — Hospedagem Vercel + Neon](adr/001-admin-hosting-vercel-neon.md). Este runbook descreve a arquitetura realmente configurada. A preparação está avançada, mas **a ativação de produção continua bloqueada** pelos gates listados abaixo.

## Arquitetura vigente

- Projeto Vercel dedicado: `luca-toniolo-admin-ui`, com UI e FastAPI na mesma origem.
- Root Directory: `backend`; framework Python; runtime Python 3.12; região de Functions `gru1`.
- SSO da Vercel obrigatório em todos os deployments (`deploymentType: all`). O SSO é uma camada adicional, não substitui autenticação da aplicação.
- Neon PostgreSQL com role de runtime `portfolio_admin`; credenciais de migration separadas.
- O site público não incorpora o painel, endpoints administrativos nem segredos.
- A biblioteca de arquivos usa dois Vercel Blob stores: ingestão privada e publicação pública. O upload inicial é direto do navegador ao store privado, com token temporário limitado por caminho, MIME, tamanho e validade. A publicação privada→pública é executada pelo backend.

## Estado operacional verificado em 23/12/2026

- PR #321 (`feat/project-media-library`) permanece aberta em draft e sem merge.
- Último commit de código validado integralmente: `17ba9d622a6ae9d47b04bda2b4f760c0ef868f19`. Frontend CI e Backend CI passaram: lint, testes, build público, auditorias, testes de API, PostgreSQL integration, grants, downgrade/reapply, Docker Compose, smoke test do painel e build da imagem backend.
- O commit seguinte `b10158e02e3bdb6b4fe121451a3727f2c54705ff` preserva campos não relacionados à mídia quando o editor sincroniza o projeto após publicar/excluir arquivos; sua CI ainda precisa terminar.
- Preview administrativo `dpl_62J45ZHSRrxtQLzeahbvaAy2byjp` está READY no commit `f0908c3a91bc04a97adfb01638e732cc0ebe6398`, com Python 3.12 e região `gru1`. Ele é anterior ao head atual e não é produção.
- O preview do commit atual ainda precisa ser gerado e verificado. A Vercel já havia limitado builds por rate limit; o preview anterior voltou a concluir com sucesso.
- Os projetos público e administrativo continuam `live: false`; nenhum deployment de produção, merge ou ativação pública foi feito.
- SSO administrativo está habilitado para todos os deployments. Domínio administrativo confirmado: `luca-toniolo-admin-ui.vercel.app`.
- O projeto administrativo já possui as variáveis de produção necessárias: `APP_ENV=production`, `DATABASE_URL` com a role `portfolio_admin`, `ADMIN_USERNAME=lv-admin`, hash Argon2id `ADMIN_PASSWORD_HASH`, `JWT_SECRET`, `JWT_EXPIRE_MINUTES=20`, `ADMIN_MFA_REQUIRED=true`, `ADMIN_MFA_ENCRYPTION_KEY`, `ADMIN_MFA_RECOVERY_PEPPER`, `CORS_ORIGINS=https://luca-toniolo-admin-ui.vercel.app`, tokens Blob privado/público e limite preventivo `BLOB_MAX_TOTAL_BYTES=850000000`. Os valores secretos não são documentados nem expostos ao frontend.
- O projeto público usa `DATABASE_URL` com role `portfolio_public` e chamadas same-origin.
- O catálogo Neon contém 26 registros importados, todos em rascunho (`published=false`). Isso é intencional: a importação não publica conteúdo automaticamente. Não fazer publicação em massa; revisar cada projeto e publicar somente materiais aprovados para a vitrine. O catálogo estático atual continua servindo o conteúdo público enquanto os registros administrativos permanecem em rascunho.
- O Neon principal continua na revisão `0012_admin_passkeys_and_devices`. A revisão `0013_project_media_library` ainda não foi aplicada. O painel detecta a ausência do schema e mantém a biblioteca de arquivos desabilitada; o restante do painel não depende da tabela nova.
- A role Neon `portfolio_admin` foi validada por consulta de leitura ao catálogo de projetos; não possui permissão para ler a tabela de controle de migrations, preservando a separação de privilégios.
- Nenhuma migration foi aplicada ao banco principal. A revisão 0013 exige backup/restauração verificados e autorização específica antes da execução.

## Vercel Blob — stores e fluxo

- Store privado: `lv-portfolio-ingest`, região `gru1`, acesso privado, conectado ao projeto administrativo.
- Store público: `lv-portfolio-public`, região `gru1`, acesso público, conectado ao projeto da vitrine.
- `BLOB_READ_WRITE_TOKEN` é o token do store privado. `PUBLIC_BLOB_READ_WRITE_TOKEN` é o token do store público e fica como secret somente no backend administrativo; nunca é enviado ao navegador.
- O navegador recebe um token temporário para upload privado, limitado a path, MIME, tamanho e expiração. Arquivos acima de 100 MB usam multipart em partes de 8 MiB; o corpo da Function não transporta o arquivo.
- A publicação exige projeto publicado e ação administrativa explícita. O backend copia o objeto privado para o store público, verifica tamanho e SHA-256 e só então marca o registro como publicado.
- A vitrine recebe caminhos same-origin `/media/...` por rewrite Vercel para o Blob público. O navegador não recebe URL privada nem token de escrita.
- Exclusão remove cópias privada e pública. Se a limpeza falhar, o registro é ocultado da vitrine e permanece em estado retryable para nova tentativa.
- Limite preventivo do produto: 850.000.000 bytes somados entre os stores. A franquia Hobby do Blob inclui 1 GB de armazenamento, 10 GB de transferência, 10.000 operações simples e 2.000 avançadas por mês. O limite de 850 MB é proteção adicional, não garantia de custo zero se outros projetos consumirem a franquia. Monitorar Blob Observability.
- O fluxo legado de versões de modelos OCI permanece desabilitado na Vercel. Não configurar Redis nem filesystem efêmero como storage.

## Variáveis de ambiente

Configurar somente na Vercel/secret manager. Nunca incluir valores secretos em commits, issues, logs, chat ou variáveis `VITE_*`.

| Variável | Ambiente | Regra |
|---|---|---|
| `APP_ENV` | Production | `production`; startup fail-closed fora desse valor na Vercel. |
| `DATABASE_URL` | Production | Neon com role de runtime `portfolio_admin`, não owner/migration. |
| `ADMIN_USERNAME` | Production | `lv-admin`. |
| `ADMIN_PASSWORD_HASH` | Production | Hash Argon2id; senha em texto puro nunca é armazenada. |
| `JWT_SECRET` | Production | Segredo aleatório independente, mínimo 32 caracteres. |
| `JWT_EXPIRE_MINUTES` | Production | 20 (intervalo aceito 5–60). |
| `ADMIN_MFA_REQUIRED` | Production | `true`. |
| `ADMIN_MFA_ENCRYPTION_KEY` | Production | Chave Fernet exclusiva para segredos TOTP. |
| `ADMIN_MFA_RECOVERY_PEPPER` | Production | Segredo independente, mínimo 32 caracteres. |
| `CORS_ORIGINS` | Production | Somente a origem HTTPS administrativa confirmada. |
| `BLOB_READ_WRITE_TOKEN` | Production | Token do store privado de ingestão. |
| `PUBLIC_BLOB_READ_WRITE_TOKEN` | Production | Token do store público; server-side only. |
| `BLOB_MAX_TOTAL_BYTES` | Production | 850.000.000 bytes, limite preventivo somado. |
| `VERCEL` | Gerenciada | Variável automática da plataforma; não cadastrar manualmente. |
| `MIGRATION_DATABASE_URL` / `MIGRATION_MODE` | Somente processo isolado | Role owner/migration e execução controlada; nunca no runtime web. |

Não configurar Redis. Variáveis `OCI_*` são reservadas ao fluxo legado/Compose, não à biblioteca de arquivos Vercel Blob.

## Gates restantes antes da ativação

1. Aguardar a CI do head atual e gerar previews dos dois projetos com o commit final.
2. Validar o runtime protegido do painel em HTTPS: senha + TOTP, recuperação de uso único, replay, expiração/revogação de sessão, rate limit, auditoria e passkeys.
3. Verificar backup restaurável e rollback do Neon antes de aplicar `0013_project_media_library`. Aplicar somente após autorização específica.
4. Após a migration, confirmar grants: `portfolio_admin` com acesso necessário à tabela privada e `portfolio_public` somente SELECT na view filtrada `public_project_media`, sem acesso direto à tabela privada.
5. Executar E2E real dos cinco tipos de arquivo (imagem, MP4/WebM, GLB, PDF, ZIP), upload multipart, publicação, SHA-256, exclusão/retry e reconciliação.
6. Testar HTTP Range real para vídeo/GLB, visualização Three.js, downloads PDF/ZIP e isolamento de mídia de projetos em rascunho.
7. Confirmar SSO em domínio, aliases, previews, assets estáticos, API e redirects.
8. Obter aprovação explícita para merge e deployment de produção.

## Não fazer

- Não desativar SSO como atalho.
- Não executar migrations automaticamente no startup.
- Não reutilizar credenciais owner/migration no runtime.
- Não expor tokens Blob ao navegador.
- Não habilitar uploads em filesystem efêmero.
- Não declarar o painel operacional apenas porque um deployment está `READY`.

A aprovação para publicar a vitrine pública não autoriza ativar o painel administrativo.
