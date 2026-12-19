# Estado operacional de produção — 19/12/2026

Este registro consolida verificações feitas diretamente no GitHub, Vercel e Neon. **READY de deployment não é prova de runtime saudável.** Nenhum envio fictício foi feito pelo formulário e nenhuma migration foi aplicada à branch principal durante esta verificação.

## Portfólio público

- Projeto Vercel: `luca-toniolo`.
- O deployment de produção mais recente consultado está em estado `READY`, mas foi construído a partir do commit `ca7934d70145815386cec12a6430db30f888d06d`.
- O commit seguinte, `17ff878e2aeccd43be795a735d3ae3a57b80eaa2`, integra o smoke HTTP aprimorado (health, readiness e preflight CORS). O CI GitHub associado ao push concluiu com sucesso, mas esse commit ainda não estava no deployment Vercel consultado.
- Tentativas de abrir a origem pública e os endpoints por um verificador externo não retornaram conteúdo acessível. Portanto, não há evidência HTTP suficiente para declarar o site/API validados ou indisponíveis.
- `VITE_CONTACT_ENABLED=false` permanece a configuração fail-closed. Não habilitar até validar health, readiness com banco, CORS e persistência de ponta a ponta em ambiente controlado.

## Banco Neon

- Projeto: `restless-pond-53230465`; banco: `portfolio`.
- Branch principal: `br-still-queen-b6c41rus`, estado `ready`.
- Consulta SQL read-only confirmou `alembic_version = 0003_autoincrement_ids`.
- Migrations posteriores permanecem pendentes na branch principal. A cadeia Alembic foi validada em PostgreSQL 16 descartável pelo CI, mas isso não aplica migrations ao Neon.
- Snapshot manual disponível: `snap-odd-king-b6zjnrbq`, criado em 30/11/2026 (`pre-cutover-0004-0009-2026-11-30`).
- Existem branches auxiliares de inspeção/pre-migration criadas em 19/12/2026. São clones/ambientes auxiliares; sua existência não prova um backup restaurável de ponta a ponta.
- A branch `restore-rehearsal-2026-12-19` aparece como restaurada a partir do snapshot. Isso registra uma etapa de ensaio, mas não substitui evidência documentada de recuperação integral e não altera a revisão 0003 observada na main.
- Nenhuma migration foi executada na main nesta atualização. Alteração de schema persistente exige autorização explícita para o alvo e as versões.

## API administrativa

- Projeto Vercel: `luca-toniolo-admin-api`.
- SSO está habilitado para todos os deployments como contenção temporária.
- O projeto possui aliases Vercel, mas não é hospedagem privada; SSO não substitui rede privada e túnel SSH.
- Segredos obrigatórios de administração/MFA e provisionamento em host privado continuam pendentes. Não provisionar credenciais no frontend público nem considerar o painel operacional.

## Critérios restantes para liberar o formulário

1. Publicar o commit atualizado do frontend/API quando a cota de deployments permitir.
2. Executar o workflow `Production HTTP smoke` contra o deployment correto e registrar os resultados.
3. Aplicar migrations pelo fluxo oficial Alembic somente após autorização explícita e preflight/recuperação aprovados.
4. Validar health, readiness, CORS e persistência com um teste controlado que não gere mensagens fictícias no banco de produção.
5. Só então habilitar `VITE_CONTACT_ENABLED` e repetir o smoke de produção.

## Critérios restantes para liberar o painel

Provisionar host/rede privados, secrets e MFA em ambiente confiável; validar acesso somente por túnel SSH e todos os testes de autenticação, replay, recuperação, sessão e auditoria. A implantação Vercel existente permanece não aprovada para uso administrativo.
