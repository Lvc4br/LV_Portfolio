# Neon — roles e migrations do backend

Estado operacional revisado em 18/12/2026. Esta documentação descreve o estado observado e não representa autorização para alterar o banco.

## Alvo verificado

- Projeto Neon: `restless-pond-53230465`
- Branch principal: `main` (`br-still-queen-b6c41rus`), estado `ready` na verificação de 18/12/2026
- Database: `portfolio`; schema: `public`
- PostgreSQL 16, região São Paulo
- Revisão Alembic confirmada por consulta SQL read-only em 18/12/2026: `0003_autoincrement_ids`

O estado live verificado em 18/12 substitui a observação histórica de 13/12 que descrevia a branch como arquivada/suspensa. Não inferir que a branch permanece ativa sem nova consulta.

## Estado das migrations

Aplicadas no Neon principal:
- `0001_initial_schema`
- `0002_contact_consent`
- `0003_autoincrement_ids`

Pendentes no Neon principal:
- `0004_model_asset_metadata`
- `0005_model_asset_versions`
- `0006_model_asset_version_grants`
- `0007_admin_sessions_and_audit`
- `0008_admin_audit_entity`
- `0009_admin_mfa_credentials`
- `0010_project_catalog_content`
- `0011_postgres_rate_limits` (proposta na PR #277; pendente de merge, validação e aprovação para produção)
- `0011_postgres_rate_limits` (proposta na PR #277; pendente de merge, validação e aprovação para produção)

As migrations pendentes estão versionadas e a cadeia completa passou pelas verificações de upgrade, consistência e downgrade/reapply em bancos PostgreSQL efêmeros no Backend CI. Isso não equivale a um ensaio de restauração do Neon nem autoriza sua aplicação no banco principal.

## Roles e privilégios observados

- `portfolio_public`: SELECT em `projects` e `model_assets`; INSERT em `contact_messages`; SELECT somente da coluna `id` de `contact_messages`; USAGE na sequence de contato.
- `portfolio_admin`: SELECT/INSERT/UPDATE/DELETE nas tabelas atuais `contact_messages`, `model_assets` e `projects`; USAGE nas sequences correspondentes.
- `portfolio_owner`: role reservada para migrations; não deve ser usada por serviços de runtime.
- Nenhuma role de runtime tem acesso à tabela `alembic_version`.
- As tabelas MFA, sessões, auditoria e versões de modelos definidas nas migrations pendentes ainda não existem no Neon principal; não confundir os grants previstos nessas migrations com privilégios live.
- A role legada `portfolio_app` ainda existe com privilégios antigos. Não a use em novos serviços. Revogação final somente após confirmar que nenhum deploy legado depende dela.

A migration `0011_postgres_rate_limits` prevê grants mínimos de SELECT/INSERT/UPDATE/DELETE na tabela de contadores para `portfolio_public` e `portfolio_admin`; a tabela ainda não existe no Neon principal. A migration `0011_postgres_rate_limits` prevê grants mínimos de SELECT/INSERT/UPDATE/DELETE na tabela de contadores para `portfolio_public` e `portfolio_admin`; a tabela ainda não existe no Neon principal. As migrations `0006`–`0009` definem grants específicos para tabelas privadas. A API pública não deve receber acesso às tabelas administrativas. Eventos de auditoria são append-only para a role administrativa; códigos de recuperação MFA podem ser removidos durante rotação, mas credenciais MFA não recebem DELETE da role administrativa.

## Variáveis privadas

Configure somente no ambiente privado do host, nunca no Git, frontend, Vite ou logs:

- `PUBLIC_DATABASE_URL`: role `portfolio_public`.
- `ADMIN_DATABASE_URL`: role `portfolio_admin`.
- `MIGRATION_DATABASE_URL`: role `portfolio_owner`, conexão direta sem Neon pooler, exclusiva do serviço one-shot `migrate`.

Nunca reutilize a URL legada `portfolio_app` para novos serviços. Não compartilhe strings de conexão ou segredos em issues, commits ou chat.

## Cutover e critérios obrigatórios

1. Confirmar custo, provisionamento, firewall, DNS e TLS da infraestrutura de hospedagem.
2. Preparar backup restaurável e executar ensaio de restauração em alvo isolado.
3. Revisar o diff de schema, dados existentes, grants e compatibilidade da aplicação.
4. Executar upgrade em ambiente isolado e validar smoke tests, API pública e API administrativa privada.
5. Obter autorização explícita para o banco principal, com alvo e revisão Alembic identificados.
6. Aplicar migrations usando somente o serviço `migrate` e `MIGRATION_DATABASE_URL`; nunca executar upgrade a partir de uma API.
7. Verificar `/ready`, grants efetivos, fluxos de contato, MFA e auditoria antes do cutover.

Não expor as portas 8000 ou 8001. A API administrativa deve permanecer fora do DNS/proxy público e ser acessada operacionalmente por túnel SSH.

## Estado de hospedagem

Em 18/12/2026, o frontend está publicado na Vercel. O deployment do frontend não comprova que a API FastAPI esteja saudável ou conectada ao frontend. A proposta de rate limiting PostgreSQL está na PR #277; a migration `0011_postgres_rate_limits` ainda não foi aplicada no Neon principal. OCI continua sendo uma opção planejada, não uma infraestrutura provisionada. A publicação de recursos pagos requer avaliação e aprovação explícita de custo.
