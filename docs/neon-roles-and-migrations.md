# Neon — roles e migrations do backend

Estado operacional revisado em 23/12/2026. Esta documentação descreve o estado observado e não representa autorização para alterar o banco.

## Alvo verificado

- Projeto Neon: `restless-pond-53230465`
- Branch principal: `main` (`br-still-queen-b6c41rus`), estado `ready`
- Database: `portfolio`; schema: `public`
- PostgreSQL 16, região São Paulo
- Revisão Alembic confirmada por consulta SQL read-only em 23/12/2026: `0012_admin_passkeys_and_devices`

## Estado das migrations

Aplicadas no Neon principal:
- `0001_initial_schema`
- `0002_contact_consent`
- `0003_autoincrement_ids`
- `0004_model_asset_metadata`
- `0005_model_asset_versions`
- `0006_model_asset_version_grants`
- `0007_admin_sessions_and_audit`
- `0008_admin_audit_entity`
- `0009_admin_mfa_credentials`
- `0010_project_catalog_content`
- `0011_postgres_rate_limits`
- `0012_admin_passkeys_and_devices`

Pendente no Neon principal:
- `0013_project_media_library` — cria a tabela privada `project_media`, índices e view `public_project_media`, com grants específicos para `portfolio_admin` e SELECT somente na view para `portfolio_public`.

A migration 0013 está versionada na PR #321 e passou pela integração PostgreSQL do Backend CI, incluindo upgrade/downgrade/reapply em banco efêmero. Isso não equivale a aplicá-la no banco principal nem a um ensaio de restauração do Neon.

## Roles e privilégios observados

Consulta read-only de `information_schema.role_table_grants` em 23/12/2026:
- `portfolio_public`: SELECT em `projects` e `model_assets`; INSERT em `contact_messages`; DML em `rate_limit_buckets` para rate limiting público.
- `portfolio_admin`: SELECT/INSERT/UPDATE/DELETE nas tabelas administrativas e editoriais existentes, incluindo sessões/auditoria/MFA, mensagens, projetos, modelos e rate limits, conforme grants específicos das migrations.
- `portfolio_owner`: role proprietária reservada para migrations; não deve ser usada por serviços de runtime.
- `portfolio_app`: role legada ainda existente com privilégios antigos. Não usar em novos serviços; revogação somente após confirmar que nenhum serviço legado depende dela.

A migration 0013 concede à role `portfolio_admin` acesso de administração à tabela `project_media`, e à role `portfolio_public` somente SELECT na view filtrada `public_project_media`. Ela revoga acesso público direto à tabela privada. Até a aplicação da migration, os endpoints de mídia não podem ser considerados operacionais no banco principal.

## Variáveis privadas

No projeto Vercel administrativo dedicado, a aplicação lê `DATABASE_URL` com a role `portfolio_admin`. No runtime público, usar a role `portfolio_public`. A role `portfolio_owner` é exclusiva do processo isolado de migrations e deve usar conexão direta, sem Neon pooler.

Nunca reutilize a URL legada `portfolio_app` para novos serviços. Não compartilhe strings de conexão ou segredos em issues, commits ou chat.

## Cutover e critérios obrigatórios

1. Confirmar custo, provisionamento, backup restaurável e ensaio de restauração em alvo isolado.
2. Revisar o diff de schema, dados existentes, grants e compatibilidade da aplicação.
3. Executar upgrade em ambiente isolado e validar smoke tests, API pública e API administrativa privada.
4. Obter autorização explícita para o banco principal, com alvo e revisão Alembic identificados.
5. Aplicar migrations usando somente o processo isolado de migration e `MIGRATION_DATABASE_URL`; nunca executar upgrade a partir de uma API.
6. Verificar grants efetivos, readiness, fluxos de contato, MFA, auditoria e biblioteca de mídia antes do cutover.

Não expor as portas 8000 ou 8001. A API administrativa deve permanecer protegida por SSO e MFA; não publicar rotas de documentação ou endpoints administrativos no projeto público.

## Estado de hospedagem

O frontend público e o painel administrativo possuem projetos Vercel separados. Em 23/12/2026, ambos os builds de preview do commit da PR #321 concluíram `READY`; o painel administrativo usa Root Directory `backend`, Python 3.12 e SSO obrigatório. Isso comprova o build, não o startup operacional: os segredos de runtime ainda precisam ser provisionados e a migration 0013 permanece pendente no Neon principal. OCI Object Storage não está provisionado; uploads permanecem desabilitados no runtime Vercel até armazenamento durável e testes reais.
