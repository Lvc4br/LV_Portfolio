# Neon — roles e migrations do backend

Estado revisado em 2026-12-18. A integração do backend na `main` não alterou o banco Neon de produção.

## Alvo provisionado

- Projeto Neon: `restless-pond-53230465`
- Branch: `main` (`br-still-queen-b6c41rus`)
- Database: `portfolio`
- Schema: `public`

## Roles de runtime

| Role | Uso | Permissões |
|---|---|---|
| `portfolio_public` | API pública | SELECT em `projects` e `model_assets`; INSERT em `contact_messages`; SELECT somente da coluna `id` para o retorno do INSERT; USAGE na sequence de contato |
| `portfolio_admin` | API privada | SELECT/INSERT/UPDATE/DELETE nas três tabelas de aplicação e USAGE nas sequences |
| `portfolio_owner` | Migrações | Owner usado pelo serviço one-shot `migrate`; não usar em APIs |

Nenhuma role de runtime tem acesso a `alembic_version`. A migration `0006_model_asset_version_grants` concede à role `portfolio_admin` somente SELECT/INSERT/UPDATE/DELETE na tabela `model_asset_versions` e USAGE/SELECT na sequence correspondente; `portfolio_public` não recebe acesso a essa tabela. A concessão é condicional à existência da role, permitindo testes locais sem criar identidades de produção. Os privilégios default de tabelas/sequences concedidos automaticamente a roles de runtime foram removidos para evitar exposição automática de futuras tabelas.

A role antiga `portfolio_app` ainda existe com privilégios antigos. Não a use em novos serviços. Revogação final da role antiga deve ocorrer depois de confirmar que nenhum deploy/serviço legado depende dela.

## Migrations aplicadas

- `0001_initial` — já existia antes desta operação.
- `0002_contact_consent` — adiciona `privacy_consent_at` e `privacy_notice_version`.
- `0003_autoincrement_ids` — configura sequences/defaults de IDs em `projects`, `model_assets` e `contact_messages`.

A versão confirmada por consulta read-only em `alembic_version` no Neon principal permanece `0003_autoincrement_ids` (29/11/2026). As migrations `0004` a `0010` estão versionadas no repositório e passaram pelos testes de PostgreSQL efêmero no Backend CI, mas ainda não foram aplicadas no Neon principal. A integração do PR #40 não executou migrations no banco de produção. A aplicação exige revisão de compatibilidade, plano de rollback, janela de manutenção e autorização explícita.

## Variáveis de ambiente

Configure no arquivo de ambiente privado do servidor, nunca no Git, frontend, Vite ou logs:

- `PUBLIC_DATABASE_URL` — conexão da role `portfolio_public`.
- `ADMIN_DATABASE_URL` — conexão da role `portfolio_admin`.
- `MIGRATION_DATABASE_URL` — conexão da role `portfolio_owner`, exclusiva do serviço `migrate`.

As URLs devem ser copiadas do Neon Console ou geradas novamente no Neon. Não reutilize a antiga URL `portfolio_app`.

## Cutover ainda pendente

1. Provisionar OCI, arquivo `.env`, firewall, DNS e TLS (infraestrutura ainda não criada).
2. Configurar as três URLs no ambiente privado do host.
3. Executar o workflow manual de deploy e verificar `/ready`.
4. Validar API pública, API administrativa por túnel SSH e migrations.
5. Depois de confirmar que nenhum serviço usa `portfolio_app`, revogar seus grants e aposentar a role antiga.

Não exponha a porta 8000, 8001 ou 6379. A API administrativa deve continuar fora do DNS público.


## Atualização operacional — 13/12/2026

- A consulta read-only de metadados encontrou a branch padrão `main` (`br-still-queen-b6c41rus`) em estado `archived` e compute suspenso. Nenhuma ação de unarchive, wake, SQL ou migration foi executada.
- A revisão `0003_autoincrement_ids` foi confirmada por consulta SQL em 29/11/2026; não foi possível revalidar `alembic_version` em 13/12 devido ao estado arquivado/suspenso. Portanto, `0003` é o último estado registrado, não uma afirmação de estado live atual.
- Migrations `0004`–`0010` continuam sem aplicação no Neon principal segundo a última consulta read-only de 18/12/2026; a cadeia 0004–0010 foi validada em PostgreSQL efêmero de CI, não no banco principal.
- Reativar branch/compute exige avaliação de custo e aprovação explícita. Antes de qualquer migration, exigir backup restaurável, revisão de grants, ensaio de upgrade/downgrade e autorização específica.
