# Neon — roles e migrations do backend

Estado atualizado em 2026-11-28.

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

Nenhuma role de runtime tem acesso a `alembic_version`. Os privilégios default de tabelas/sequences concedidos automaticamente a roles de runtime foram removidos para evitar exposição automática de futuras tabelas.

A role antiga `portfolio_app` ainda existe com privilégios antigos. Não a use em novos serviços. Revogação final da role antiga deve ocorrer depois de confirmar que nenhum deploy/serviço legado depende dela.

## Migrations aplicadas

- `0001_initial` — já existia antes desta operação.
- `0002_contact_consent` — adiciona `privacy_consent_at` e `privacy_notice_version`.
- `0003_autoincrement_ids` — configura sequences/defaults de IDs em `projects`, `model_assets` e `contact_messages`.

A versão confirmada em `alembic_version` é `0003_autoincrement_ids`. As tabelas estavam vazias antes da operação; nenhum registro foi alterado. A migration foi primeiro testada em branch temporária, inspecionada e depois aplicada à branch `main`; a branch temporária foi removida.

## Variáveis de ambiente

Configure no arquivo de ambiente privado do servidor, nunca no Git, frontend, Vite ou logs:

- `PUBLIC_DATABASE_URL` — conexão da role `portfolio_public`.
- `ADMIN_DATABASE_URL` — conexão da role `portfolio_admin`.
- `MIGRATION_DATABASE_URL` — conexão da role `portfolio_owner`, exclusiva do serviço `migrate`.

As URLs devem ser copiadas do Neon Console ou geradas novamente no Neon. Não reutilize a antiga URL `portfolio_app`.

## Cutover ainda pendente

1. Provisionar OCI, arquivo `.env`, firewall, DNS e TLS.
2. Configurar as três URLs no ambiente privado do host.
3. Executar o workflow manual de deploy e verificar `/ready`.
4. Validar API pública, API administrativa por túnel SSH e migrations.
5. Depois de confirmar que nenhum serviço usa `portfolio_app`, revogar seus grants e aposentar a role antiga.

Não exponha a porta 8000, 8001 ou 6379. A API administrativa deve continuar fora do DNS público.
