# Estado de prontidão para produção — 22/12/2026

Este documento registra o estado verificado do portfólio nesta data. Ele complementa os runbooks operacionais anteriores, alguns dos quais ficaram desatualizados após as migrations 0012 e a implementação da biblioteca de mídia. Não é autorização para executar mudanças em produção.

## Estado confirmado

| Área | Estado verificado |
|---|---|
| Repositório | `Lvc4br/LV_Portfolio` |
| Branch principal | `main` em `811773af067f241c7e0919f7b269c2844da9d25f` |
| Biblioteca de mídia | PR #321 aberta, branch `feat/project-media-library`, head `4d4e9037de3fb5f6de44e8919ea670286fc8fb7e` |
| PR #321 | 18 commits, 20 arquivos; não mergeada |
| CI da PR #321 | Backend e frontend concluídos com sucesso; integração PostgreSQL validou upgrade, downgrade/reapply e privilégios |
| Neon produção | Projeto `restless-pond-53230465`, branch `br-still-queen-b6c41rus`, database `portfolio` |
| Alembic em produção | `0012_admin_passkeys_and_devices` (consulta read-only em 22/12/2026) |
| Migration 0013 | Testada em branch Neon descartável; NÃO aplicada na branch principal |
| OCI | Provisionamento e configuração operacional não foram verificados nesta sessão |
| Deploy de produção | Nenhum deploy da PR #321 foi executado ou confirmado nesta sessão |

## Escopo da PR #321

A biblioteca unificada adiciona upload, associação por projeto e publicação explícita para:

- Imagens: capa, galeria e miniaturas.
- Vídeos: MP4 e WebM.
- Modelos 3D: GLB 2.0 e miniaturas associadas.
- Documentos: PDF.
- Arquivos: ZIP e materiais complementares.

Os uploads são privados até publicação explícita. A API pública expõe somente mídias publicadas associadas a projetos publicados. O frontend administrativo permite selecionar arquivos locais e gerenciar os ativos sem inserir URLs manualmente.

A implementação depende de armazenamento durável OCI com buckets privado/público separados. O upload persistente permanece desabilitado em runtime Vercel. Vídeos são servidos sem transcodificação; Range/206, CORS e reprodução real no navegador ainda precisam ser homologados no ambiente de produção.

## Sequência segura de liberação

1. Confirmar a infraestrutura real OCI: VM, região, buckets, Instance Principal, Dynamic Group, IAM, hostname/CDN, TLS, CORS, Range/206, backups e política de custo.
2. Confirmar se a infraestrutura suporta todos os formatos e limites da PR #321; revisar limites do Nginx e do backend em conjunto.
3. Obter e verificar backup lógico recente do Neon, incluindo leitura do arquivo com `pg_restore --list`, e documentar recuperação.
4. Reconfirmar projeto, branch, database e revisão Alembic imediatamente antes da janela de manutenção.
5. Aplicar a migration `0013_project_media_library` somente após autorização específica para a branch de produção e backup validado.
6. Confirmar `alembic current --check-heads`, grants, view pública e isolamento da tabela privada.
7. Fazer merge da PR #321 após gates de infraestrutura e banco estarem satisfeitos.
8. Implantar backend e frontend em sequência compatível com o schema; validar health/readiness e rollback.
9. Executar testes reais de upload, publicação, exclusão, associação por projeto, GET/HEAD, Range/206, CORS, viewer GLB, vídeo, PDF e ZIP.
10. Só então habilitar a funcionalidade de upload para o administrador e considerar a biblioteca pronta.

## Bloqueios que não devem ser contornados

- Não fazer merge/deploy da PR #321 antes de a migration 0013 estar aplicada e o runtime durável estar pronto: a aplicação pode falhar na verificação de readiness e o upload não terá armazenamento persistente.
- Não aplicar migrations em produção sem backup lógico recente e verificado, alvo reconfirmado e aprovação específica.
- Não executar Terraform apply, criar VM/buckets ou habilitar recursos potencialmente pagos sem confirmar tenancy, região, compartimento, shape, exposição e custo.
- O workflow `deploy-oci-backend.yml` faz rsync de código para a VM antes de verificar o Alembic head. Portanto, não o use como teste read-only de credenciais ou conectividade.
- Os workflows de deploy OCI exigem secrets de SSH e ambiente de produção. A existência desses workflows não comprova que os secrets estejam configurados nem que a VM esteja acessível.
- Não expor a porta administrativa 8001 nem credenciais, URLs de banco ou chaves privadas em logs, commits ou frontend.

## Runbooks anteriores

O `docs/neon-production-migration-runbook.md` foi escrito para uma revisão anterior do schema e informa `0003_autoincrement_ids`; essa informação está superada pela leitura read-only de 22/12/2026, que confirmou `0012_admin_passkeys_and_devices`. Não use a revisão antiga como retrato do estado atual.

O `docs/oci-object-storage-runbook.md` descreve pré-requisitos e procedimentos de OCI, mas seu estado de provisionamento não foi revalidado nesta sessão. Trate qualquer declaração histórica de ausência de recursos como não confirmada até inspeção da tenancy.

## Evidências e referências

- PR #321: https://github.com/Lvc4br/LV_Portfolio/pull/321
- Branch/head da PR: `feat/project-media-library` / `4d4e9037de3fb5f6de44e8919ea670286fc8fb7e`
- Main observado: `811773af067f241c7e0919f7b269c2844da9d25f`
- Neon produção observado: `restless-pond-53230465` / `br-still-queen-b6c41rus` / `portfolio`
- Revisão Alembic observada: `0012_admin_passkeys_and_devices`
- Teste da migration 0013 em branch descartável: tabela privada, view pública e grants verificados; nenhuma alteração aplicada na branch principal.
