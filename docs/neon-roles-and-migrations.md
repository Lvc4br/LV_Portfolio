# Neon — roles e migrations do backend

Estado operacional verificado em 18/12/2026. Esta documentação descreve o estado observado; não representa autorização para alterar o banco.

## Alvo

- Projeto Neon: `restless-pond-53230465`
- Branch principal: `main` (`br-still-queen-b6c41rus`), estado `ready`
- Database: `portfolio`; schema: `public`
- PostgreSQL 16, região São Paulo
- Revisão Alembic confirmada por consulta SQL read-only em 18/12/2026: `0003_autoincrement_ids`

A branch principal está acessível e pronta. O registro histórico de 13/12 que descrevia a branch como arquivada/suspensa foi superado pela inspeção live de 18/12.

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

As migrations pendentes estão versionadas e a cadeia completa passou pelas verificações de upgrade, consistência e downgrade/reapply em bancos efêmeros no Backend CI. Isso não equivale a um ensaio de restauração do Neon nem autoriza sua aplicação no banco principal.

## Roles e privilégios observados

- `portfolio_public`: SELECT em `projects` e `model_assets`; INSERT em `contact_messages`; SELECT somente da coluna `id` de `contact_messages`; USAGE na sequence de contato.
- `portfolio_admin`: SELECT/INSERT/UPDATE/DELETE nas tabelas atuais `contact_messages`, `model_assets` e `projects`; USAGE nas sequences correspondentes.
- `portfolio_owner`: role reservada para migrations; não deve ser usada por serviços de runtime.
- Nenhuma role de runtime tem acesso à tabela `alembic_version`.
- As tabelas MFA, sessões e versões de modelos definidas nas migrations pendentes ainda não existem no Neon principal, portanto os grants dessas migrations não devem ser confundidos com privilégios live.
- A role legada `portfolio_app` ainda existe com privilégios antigos. Não a use em novos serviços. Revogação final somente após confirmar que nenhum deploy legado depende dela.

As migrations `0006`–`0009` definem grants específicos para tabelas privadas. Em particular, a API pública não deve receber acesso às tabelas administrativas; eventos de auditoria são append-only para a role administrativa; códigos de recuperação MFA podem ser removidos durante rotação, mas credenciais MFA não recebem DELETE da role administrativa.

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

Não expor as portas 8000, 8001 ou 6379. A API administrativa deve permanecer fora do DNS/proxy público e ser acessada operacionalmente por túnel SSH.

## Estado de hospedagem

Em 18/12/2026, a aplicação frontend está publicada na Vercel, mas a API FastAPI ainda não está implantada nem conectada ao frontend. OCI continua sendo uma opção planejada, não uma infraestrutura provisionada. A publicação requer autorização de custo antes de criar recursos pagos.
