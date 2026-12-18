# Relatório de continuidade — LV_Portfolio

> **Arquivo histórico — não representa o estado atual em 18/12/2026.** Este documento preserva verificações e decisões feitas em 13/12. Desde então, a `main` e a infraestrutura mudaram: o frontend está publicado na Vercel, `VITE_API_BASE_URL` foi cadastrada no ambiente temporário, mas o runtime da API segue sem validação por falta de Redis compartilhado; a branch Neon foi novamente consultada em modo read-only e a revisão live registrada é `0003_autoincrement_ids`; as migrations 0004–0010 continuam pendentes. Para o estado operacional atual, consulte [README](../README.md), [integração frontend/API](frontend-public-api-integration.md), [status do backend](backend-mvp-status.md) e [runbook Neon](neon-production-migration-runbook.md). O nome atual do case acadêmico é **TCC — Portal CPS Web + NSA (planejado)**; referências históricas a “NSA 2.0” não descrevem o escopo atual nem uma implementação funcional.

---

**Data:** 13/12/2026  
**Base auditada:** `e972579993f96800756ff19e12445a572be876ae` (13/12/2026)
**Escopo:** estado pós-catálogo de 22 projetos, triagem de pull requests antigas e publicação.

## Estado confirmado

- A PR #105 foi integrada na `main`; o catálogo contém 22 projetos e inclui os projetos recentes do ecossistema pessoal e do Lab Técnico ETEC.
- CI da PR #105 e CI de `main` passaram; o workflow de publicação GitHub Pages também concluiu com sucesso.
- GitHub Pages: https://lvc4br.github.io/LV_Portfolio/
- Domínio oficial: https://luca-toniolo.vercel.app/
- O deployment Production do Vercel continua apontando para o commit anterior `1ce7f068e0adb51dffcdc0493f0d2928e12d4186`. A resposta HTTP 200 não significa conteúdo atualizado: o bundle verificado ainda não contém os projetos Engineering Platform, Portal CPS Web e NSA 2.0.
- A tentativa de deploy Production foi bloqueada pelo limite diário da API gratuita (HTTP 402, `api-deployments-free-per-day`). Não houve upgrade, cobrança, alteração de domínio ou tentativa de contornar o limite.
- Backend FastAPI não está implantado em produção; `VITE_API_BASE_URL` não está configurada no projeto Vercel. Nenhuma migration foi aplicada no Neon nesta continuidade.
- QA visual real em desktop/mobile, WebGL, teclado, reduced motion e rotas continua pendente. Não declarar V1.0.0 concluída.

## Retriagem das PRs históricas — 13/12/2026

As PRs antigas abaixo estão encerradas sem merge. A verificação foi feita contra a árvore atual da `main`, não apenas pelo estado da PR:

| PR | Proposta original | Estado atual na main | Conclusão |
|---|---|---|---|
| #62 | Enquadramento do viewer GLB em telas verticais | `getCameraFitDistance` está em `threeViewerEngine.js`, aplicado no enquadramento inicial e no resize; testes cobrem viewport portrait, landscape e dimensões inválidas. | Implementação presente e coberta por testes; PR antiga supersedida. |
| #74 | Formulários de Issues | `.github/ISSUE_TEMPLATE/01-bug.yml`, `02-feature.yml`, `03-task.yml` e `config.yml` estão presentes; blank issues desabilitadas. | Formulários já incorporados por alterações posteriores; PR antiga supersedida. |
| #60 | Atualização de dependências de desenvolvimento | `package.json` e `package-lock.json` atuais já contêm as versões propostas (Testing Library, types React, Vite, Vitest, ESLint, Sharp, globals). CI executa `npm ci` e auditorias npm. | Atualizações presentes; PR antiga supersedida. |
| #57 | `hashicorp/setup-terraform@v4` | `.github/workflows/terraform-oci-validation.yml` usa v4. | Atualização presente; PR antiga supersedida. |
| #56 | `actions/setup-python@v7` | `.github/workflows/backend-ci.yml` usa v7 nos jobs Python. | Atualização presente; PR antiga supersedida. |
| #8 | Fundação multipágina | Rotas, páginas, navegação, contato e testes da fundação estão na main; a PR original continua fechada sem merge. | Escopo substituído pela implementação consolidada; não reabrir PR histórica. |

Não há PR aberta dessas séries históricas. Não reabrir nem mesclar branches antigas; mudanças futuras devem partir da main atual.

## Bloqueadores de V1.0.0

1. Atualizar o Production do Vercel para o SHA atual, após a janela do limite diário, sem upgrade ou cobrança não autorizados.
2. Executar smoke tests e QA visual real do domínio oficial.
3. Implantar e validar backend/API em infraestrutura aprovada; configurar a URL pública de API sem expor segredos.
4. Rever e testar migrations 0004–0009 em ambiente isolado, com backup/restore e rollback comprovados; não aplicar no Neon principal sem autorização específica.
5. Completar painel administrativo privado com MFA, auditoria e controles de sessão.
6. Completar fluxo GLB de ingestão, versionamento, permissões e publicação, validando o cubo canônico ponta a ponta.
7. Validar retenção/exclusão de mensagens, anti-abuso, logs, backups e operação.
8. Fazer QA desktop/mobile, teclado, leitor de tela básico, reduced motion e fallback WebGL.

## Próxima sequência técnica recomendada

1. Completar QA visual e funcional em browser real (desktop/mobile, teclado, foco, reduced motion, contraste, console/network e WebGL).
2. Resolver autorização/custo para reativar Neon e validar backup/restore antes de qualquer migration.
3. Definir e aprovar hosting do FastAPI, depois implantar e validar health/readiness, CORS, rate limit e contato.
4. Configurar `VITE_API_BASE_URL` somente após endpoint HTTPS validado.
5. Validar OCI/Object Storage, ingestão/publicação GLB, checksum e carregamento no viewer.
6. Provisionar admin privado com MFA, recuperação, sessão e auditoria.
7. Configurar branch protection e required checks com permissão administrativa.

## Restrições mantidas

- React 19 + Vite + Three.js direto + Vitest; sem React Three Fiber, Drei ou Tailwind.
- Preservar `threeViewerEngine.js`; animações somente GSAP e `@gsap/react`, respeitando `prefers-reduced-motion`.
- Não aplicar migrations em produção, provisionar infraestrutura paga, habilitar cobranças ou alterar billing sem autorização específica.
- Não considerar Preview como Production, CI como QA visual, nem um HTTP 200 de versão antiga como publicação atualizada.


## Continuidade — PR #119 e recuperação de rotas Production (13/12/2026)

- Auditoria HTTP do domínio oficial encontrou quatro rotas definidas no React Router, mas ausentes do sitemap consumido pelo pré-renderizador: `/academic`, `/academic/tcc`, `/experience` e `/lab`. Todas retornavam HTTP 404 em acesso direto.
- A correção foi integrada pela PR #119: https://github.com/Lvc4br/LV_Portfolio/pull/119.
- Merge commit da main: `67d5c783b75148514f4d689849d793eada7728b2`.
- `public/sitemap.xml` agora lista as quatro páginas; `scripts/prerender-routes.js` contém título/descrição/canonical correspondentes e gera os arquivos estáticos durante o build.
- `vercel.json` adiciona redirects permanentes para `/3d`, `/programacao` e `/work/ux-ui`.
- `scripts/smoke-production.mjs` verifica aliases, todas as rotas do sitemap, assets JS/CSS, robots, GLB e rota desconhecida. As expressões regulares do script também foram corrigidas.
- CI da PR #119 e CI pós-merge da main (#1181) passaram: auditorias de dependências, lint, testes, build de produção e build GitHub Pages subpath.
- Vercel Production está READY e aponta para o merge SHA acima. O domínio oficial foi atualizado sem deploy manual ou alteração de billing.
- Smoke HTTP pós-deploy: 15 caminhos principais e aliases foram verificados com HTTP 200; `/models/inbox/gameboy.glb` retornou `model/gltf-binary`. O sitemap Production retorna HTTP 200 e lista 33 rotas, incluindo as quatro páginas recuperadas.
- O workflow GitHub Pages #126 concluiu build e upload do artefato; a etapa de deploy ainda estava em execução na última consulta.

### Limites de validação que permanecem

- O smoke HTTP confirma status, conteúdo HTML, metadados e entrega de assets; não substitui inspeção visual por navegador real, dispositivos físicos, leitor de tela, WebGL efetivo, teclado ou reduced motion.
- O Preview da PR #119 confirmou as novas rotas e metadados. A Production foi revalidada por HTTP após o deploy.
- A sessão de desktop/browser interativo não foi aberta para evitar criar um sandbox Vercel potencialmente faturável sem autorização. O link Production permanece disponível para visualização manual.

### Próximos bloqueadores V1.0.0

1. QA visual e funcional real em desktop/mobile, WebGL, teclado, leitor de tela básico e reduced motion.
2. Backend FastAPI ainda sem deploy de produção; hosting, VM, DNS, TLS, Redis, Object Storage e monitoramento precisam de decisão/provisionamento.
3. Migrations 0004–0009 ainda exigem ambiente isolado, backup/restore/rollback comprovados e autorização explícita antes de qualquer aplicação no Neon principal.
4. Expandir o contrato do catálogo público para novos projetos, incluindo área, status, ferramentas, especialidades, galeria e estudos de caso.
5. Validar o fluxo completo de assets GLB em OCI: ingestão privada, revisão, ativação, versionamento, checksum e entrega pública.
6. Painel administrativo separado e privado com MFA; MFA implementada em código/CI, mas ainda não provisionada em infraestrutura real.
7. Definir retenção/exclusão de mensagens, backup operacional, rotação/recuperação de MFA e monitoramento.

Nenhuma migration no Neon principal, provisionamento de infraestrutura paga, exposição da Admin API ou alteração de billing foi executada nesta continuidade.


## Continuidade — contrato completo do catálogo (13/12/2026)

- PR #121 integrada: https://github.com/Lvc4br/LV_Portfolio/pull/121.
- Merge commit atual: `45f90a0e8b8881f3d5357606b236649eb1fad92a`.
- Backend/Frontend CI da PR passaram. Backend: migrations em SQLite e PostgreSQL, consistência ORM/Alembic, grants, testes API, downgrade/reapply e build Docker. Frontend: auditorias, lint, Vitest, build e GitHub Pages subpath.
- Migration `0010_project_catalog_content` foi criada e validada em bancos efêmeros do CI, mas não foi aplicada ao Neon principal.
- Contrato de projetos agora cobre área, status, número, disciplinas, especialidades, ferramentas, galeria, estudos de caso, vídeo, código, imagem e links. O frontend mescla metadados remotos, preserva o catálogo local como fallback e acrescenta novos slugs publicados.
- O pré-renderizador consulta a API em build quando `VITE_API_BASE_URL` está configurada e inclui rotas publicadas no sitemap. O Vercel usa fallback SPA para `/work/:area/:id`; páginas estáticas conhecidas mantêm seu HTML/SEO específico.
- Vercel Production foi atualizado para o merge SHA acima. Revalidação HTTP: todas as 33 URLs do sitemap responderam HTTP 200; aliases legados e fallback de slug dinâmico também responderam HTTP 200. O projeto conhecido manteve título pré-renderizado específico.
- O workflow GitHub Pages #128 teve build e upload do artefato concluídos; o deploy ainda estava em execução na última consulta.

### Pendências atualizadas

Concluídos nesta continuidade: recuperação das quatro rotas institucionais, aliases legados, fallback de rota para novos projetos, expansão do contrato do catálogo e documentação associada.

Ainda pendentes para V1.0.0:
1. QA visual/funcional real em navegador desktop/mobile, WebGL, teclado, leitor de tela básico e reduced motion.
2. Backend FastAPI sem deploy de produção; definir hosting, DNS/TLS, Redis, Object Storage, monitoramento e configurar `VITE_API_BASE_URL`/CORS/secrets.
3. Aplicar migrations no banco de destino somente após backup/restore comprovados, revisão de grants/rollback e autorização explícita.
4. Validar o fluxo completo de ingestão/revisão/versionamento/publicação de GLB no Object Storage.
5. Painel administrativo privado com MFA provisionada e fluxos de recuperação testados.
6. Definir retenção/exclusão de mensagens, backups operacionais, monitoramento e recuperação de incidentes.

Não houve provisionamento pago, alteração de billing, exposição da Admin API ou aplicação de migration no banco principal.

## Atualização de continuidade — fotografia mais recente (13/12/2026, após PR #125)

> Esta seção substitui as listas de PRs antigas e os estados de deployment descritos nas seções anteriores como fotografia operacional atual. As seções anteriores permanecem como histórico das decisões e verificações feitas naquele momento.

### Repositório e CI

- `main` atual: `0d723b1ab6ac9853efdac3b8b9b68511fdb3c7fd` (PR #125 integrada).
- CI da main: run #1205, sucesso.
- PRs #123, #124 e #125 estão integradas; não há PR aberta anterior à retomada. A PR #126 está em revisão/CI para reconciliar esta documentação e a cadeia de migrations.
- PRs antigas #8 e #60 foram encerradas como supersedidas; as melhorias aproveitadas foram portadas em PRs menores. PR #110, #112, #113, #114 e #115 também já foram integradas.

### Publicação

- Vercel Production READY: deployment `dpl_h8bnEsh15R7i6w5vRwpPkc4HyYoA`, alias `luca-toniolo.vercel.app`, SHA `9061335a061a1d8f3eed5ae5404c6d5b390f5609`.
- O SHA de Production é anterior à main atual. O domínio oficial respondeu HTTP 200 e o HTML entregue inclui metadados essenciais; 33 URLs do sitemap e rotas/aliases verificados passaram nos smoke tests HTTP. Isso não comprova QA visual nem renderização WebGL.
- GitHub Pages #132 falhou somente no job de publicação com `Deployment failed, try again later`, após build, validação, build de subpath e upload aprovados. Pages é canal alternativo/legado; não insistir em retries repetidos enquanto o serviço estiver falhando.
- Vercel Preview reportou `build-rate-limit` em PRs recentes. Isso não é resultado de CI GitHub Actions nem motivo para alterar plano/billing.

### Backend, banco e ativos

- FastAPI permanece sem deployment de produção confirmado. Não há confirmação de OCI VM, DNS, TLS, Nginx, Redis operacional ou Object Storage provisionados.
- Neon principal documentado com migrations `0001`–`0003` aplicadas. Migrations `0004`–`0010` estão no repositório e foram validadas em ambientes isolados de CI; nenhuma foi aplicada ao Neon principal.
- Backup verificável, ensaio de restore, rollback, revisão de grants e autorização explícita para o alvo exato continuam obrigatórios antes de qualquer migration no banco principal.
- Upload/ativação/publicação de GLB em OCI, MFA provisionado e admin privado ainda não foram validados ponta a ponta.

### Próximas correções prioritárias

1. Concluir PR #126 somente após CI frontend e Backend CI verdes.
2. Obter QA real de navegador desktop/mobile para rotas, foco/teclado, reduced motion, fallback WebGL e renderização do cubo GLB; não declarar esse gate concluído com HTTP ou jsdom.
3. Preparar checklist de preflight do backend com inventário dos recursos e secrets ausentes, sem provisionar nem publicar nada sem autorização.
4. Planejar backup/restore e revisão das migrations `0004`–`0010`; manter o Neon principal intocado até autorização explícita.
5. Validar fluxo GLB real e admin privado com MFA somente após infraestrutura aprovada.

Nenhum deploy Production, migration, provisionamento pago, alteração de secrets ou mudança de billing foi executado nesta atualização.


## Continuidade — PR #127–#129 e fotografia operacional (13/12/2026)

- PR #127 integrada: corrigiu `client_max_body_size` do Nginx de 2 MiB para 110 MiB, compatível com arquivo GLB de até 100 MiB mais overhead multipart.
- PR #128 integrada: adicionou testes de regressão para o limite Nginx/API e para o isolamento da Admin API em loopback; corrigiu a documentação da cadeia migrations 0004–0010.
- PR #129 integrada: criou `docs/V1-RELEASE-QA-ACCEPTANCE-CHECKLIST.md`, separando CI automatizado, QA real de navegador/dispositivo e validação operacional de produção.
- Main após PR #129: `8e0ed6c62c71e2a8849a5ed55d285454812c6a19`.
- CI da main #1215 concluiu com sucesso.
- GitHub Pages #136: build e deploy concluídos com sucesso.
- Preview Vercel da PR #129 ficou READY no SHA da PR; não é Production. O alias Production continua READY no SHA antigo `9061335a061a1d8f3eed5ae5404c6d5b390f5609`. Check Vercel no merge SHA atual informa rate limit de deployment com janela de 24h.
- Branch `main` permanece `protected=false`; nenhuma alteração administrativa foi aplicada. O endpoint detalhado de proteção não estava disponível para a integração atual.
- Backend, Neon principal, OCI, secrets, billing e Production não foram modificados. Migrations 0004–0010 seguem sem aplicação no Neon principal.

### Próximos passos seguros

1. GitHub Pages #136: build e deploy confirmados como sucesso.
2. Fazer QA visual/funcional real do viewer e das páginas em navegador desktop/mobile; registrar evidências e abrir issues para falhas reproduzíveis.
3. Atualizar Vercel Production somente após o rate limit liberar, sem upgrade ou alteração de billing não autorizados.
4. Preparar preflight do backend, backup/restore/rollback e validação isolada das migrations; não tocar no Neon principal sem autorização explícita.
5. Configurar proteção de `main` e required checks com acesso administrativo apropriado.
6. Concluir o fluxo GLB e admin MFA apenas quando infraestrutura aprovada estiver disponível.

**Não declarar V1.0.0 pronta** até todos os critérios obrigatórios do checklist terem evidência aprovada ou uma decisão explícita de escopo ter removido as funcionalidades não operacionais da versão pública.


## Continuidade — verificação de produção e CI após PR #133 (13/12/2026)

- Main: `c5a754dc5dfb19b90aa25002a29ae9906f7140ab`; PR #133 integrada. Não há PR aberta na consulta realizada.
- CI frontend #1225 (`49170532811`), Backend CI #669 (`49170532897`) e GitHub Pages #140 (`49170532770`) passaram no SHA atual. Backend CI validou PostgreSQL em ambiente efêmero, incluindo grants, upgrade, downgrade e reapply; não representa alteração no Neon principal.
- Vercel Production `READY`: `dpl_BcLBiwVBzxSb5HzVo9TT4dMzAcg8`, SHA `87e5736f46165eb04a4018f7fb381454e3f292e3`. A diferença para `main` é exclusivamente `.github/workflows/backend-ci.yml`; o código da aplicação em Production e main é equivalente.
- Smoke HTTP concluído: 33/33 URLs do sitemap retornaram 200; `/`, `/robots.txt`, `/sitemap.xml`, aliases legados, rota dinâmica de catálogo e `/models/inbox/gameboy.glb` retornaram 200; rota inexistente retornou 404. O GLB público respondeu `model/gltf-binary`.
- `/assets/cubo.glb` retornou 404 porque o fixture de origem é importado por Vite via `?url` e não é servido por esse caminho literal. A biblioteca e a home consomem o asset importado; o URL final gerado e a renderização precisam ser confirmados em navegador com WebGL. Não marcar 3D QA como aprovado por esse smoke.

### Pendências remanescentes (sem mudança de estado)

1. QA visual/funcional em browser real desktop/mobile: responsividade, navegação, foco/teclado, temas/contraste, reduced motion, console/network, WebGL, controles, lifecycle e performance.
2. Backend de produção ainda sem hosting confirmado; health/readiness, CORS, rate limiting, contato e observabilidade reais não verificados.
3. Neon principal: migrations 0004–0010 continuam não aplicadas; exigir backup/restore/rollback ensaiados e autorização explícita.
4. OCI/Object Storage: provisionamento, IAM, buckets, fluxo de ingestão/publicação GLB e MFA/admin privado sem validação operacional ponta a ponta.
5. Branch `main` continua sem proteção (`protected=false` na consulta anterior); endpoint de configuração não disponível pela integração. Requer permissão administrativa e configuração explícita.
6. Release V1.0.0 não deve ser declarada enquanto os gates obrigatórios do checklist não tiverem evidências ou escopo formalmente reduzido.


## Read-only operational inspection — 13/12/2026

- Neon project `lv-portfolio-db` (`restless-pond-53230465`) was found. Its sole `main` branch (`br-still-queen-b6c41rus`) is `archived` since 2026-12-13 01:29 UTC, is default/primary and is not protected. The compute is suspended/idle since 2026-11-30; database `portfolio` and roles `portfolio_owner`, `portfolio_app`, `portfolio_admin`, and `portfolio_public` exist. No SQL query, unarchive, compute wake, role change, migration or billing action was performed. As a result, migration state cannot be independently queried in this pass; the documented 0001–0003 state remains unverified against a live connection.
- Vercel Production environment variable names (values not decrypted) are `VITE_NEXO_SITE_ID`, `VITE_NEXO_COLLECT_URL` and `VITE_SITE_URL`. `VITE_API_BASE_URL` is absent, confirming the frontend is not configured to consume the FastAPI backend in Production.
- Vercel runtime error aggregation returned no runtime errors in the last 24 hours. Error/fatal runtime-log query returned no entries in the last 30 minutes. This is limited to the available Hobby-plan retention and does not replace browser console/network QA.
- Vercel Security Review findings endpoint returned HTTP 404 for this project; no conclusion of zero security findings can be made from that endpoint.
- No production resources were resumed or modified. The archived Neon branch must not be unarchived or have compute awakened until cost/operational impact is reviewed and explicitly approved.


## Baseline atual — 13/12/2026 (substitui estados históricos acima)

main `e972579993f96800756ff19e12445a572be876ae` (13/12/2026). Frontend CI #1231 (`49172081631`) e GitHub Pages #143 (`49172081716`) passaram nesse SHA. Vercel Production READY: deployment `dpl_3UhmuBj2TFdJyDwozaxomy5vTCRF`, source SHA `09c6fad1a3f9f799fb7779a9d5284510f7c82be2`; comparação com main indica que as únicas diferenças são documentação, sem alteração no código da aplicação. Smoke HTTP independente: 33/33 URLs do sitemap, raiz, robots, sitemap, aliases, fallback dinâmico e GLB público responderam 200; rota inexistente respondeu 404. Isso não é QA visual/browser/WebGL. Backend FastAPI ainda não está conectado: `VITE_API_BASE_URL` ausente em Production. Neon branch `main` arquivada e compute suspenso; nenhuma reativação, query SQL ou migration foi feita.

### Estado operacional confirmado
- Main CI #1231 e GitHub Pages #143 passaram no SHA atual. Não há PR aberta na última consulta.
- Vercel Production READY no deployment `dpl_3UhmuBj2TFdJyDwozaxomy5vTCRF`, SHA `09c6fad1a3f9f799fb7779a9d5284510f7c82be2`; o diff até main contém somente documentação.
- 33/33 URLs do sitemap e rotas/recursos de smoke responderam corretamente via HTTP. QA visual, acessibilidade e WebGL real continuam pendentes.
- Neon `main` está arquivada; compute suspenso. Nenhuma ação de reativação ou migration foi executada.
- `VITE_API_BASE_URL` não está configurada em Production; API FastAPI não está conectada.
- `main` continua desprotegida. Requer ação administrativa no GitHub.

### Próxima tarefa técnica independente
- Adicionar testes de regressão automatizados ao script `scripts/smoke-production.mjs`, para validar resposta de rotas, assets, sitemap, content-types e comportamento de falha sem depender do domínio real. Em paralelo, manter os bloqueios externos documentados.


## Atualização técnica após PRs #137–#138 — 13/12/2026

- Main atual: `8c6ddb3a3efe59995b16c30f6f581c9bc0c12cae`. PR #137 integrou testes do smoke HTTP com servidor local fixture; CI PR #137 e CI pós-merge passaram.
- PR #138 integrou tratamento explícito de timeout e falha de rede, com status `null` no check, erro estruturado no relatório e continuação das verificações independentes; CI PR #138 e CI pós-merge #49173127637 passaram.
- Testes do smoke cobrem site saudável, assets JS/CSS, robots, sitemap, aliases, GLB, 404 esperado, asset ausente e conexão interrompida.
- Production `dpl_3UhmuBj2TFdJyDwozaxomy5vTCRF` (SHA `09c6fad1a3f9f799fb7779a9d5284510f7c82be2`) difere da main apenas em docs/scripts/testes, não no bundle da aplicação.
- A próxima melhoria é expor o comando de smoke via npm e documentar seu uso; isso não substitui browser QA.


## Atualização após PRs #137–#140 — 13/12/2026

- Main atual: `5983ece92f603b7e664f1d02090bfddecc7dd0e4`. PR #137: testes locais para o smoke HTTP; PR #138: tratamento estruturado de rede/timeouts; PR #139: `npm run smoke:production` e instruções no README; PR #140: trigger automático após deployment Production bem-sucedido.
- CI pós-merge #49173398398 e #49173584234 passaram. Pages #49173398370 passou; Pages pós-PR #140 aguardava conclusão na data desta atualização.
- Production `dpl_3UhmuBj2TFdJyDwozaxomy5vTCRF` (SHA `09c6fad1a3f9f799fb7779a9d5284510f7c82be2`) não contém mudanças no bundle da aplicação em relação à main; diferenças estão em docs, workflow, scripts e package script.
- Smoke HTTP manual: 33/33 rotas de sitemap + assets/aliases/robots/sitemap/GLB com 200; rota inexistente 404. Testes automatizados cobrem site saudável, asset ausente e falha de rede.
- Workflow de smoke agora agenda diariamente, permite dispatch manual e escuta `deployment_status` bem-sucedido no ambiente Production. A execução real pós-deploy ainda depende de o provedor emitir esse evento.
- QA visual, acessibilidade e WebGL real permanecem pendentes; Neon segue arquivado/compute suspenso; `VITE_API_BASE_URL` ausente; backend/OCI/MFA não operacionais; `main` sem proteção.


## Continuidade após PRs #142–#145 — 13/12/2026

main `42dd770e9caf4fd0bd6156c4895f4a4549f12e3b` (13/12/2026). Frontend CI #49176323431, Backend CI #49176323427 (test, PostgreSQL integration and dependency-audit jobs) and GitHub Pages #49176323390 all passed. Vercel Production READY: deployment `dpl_DFuFrhnHn9WmrJEYwoiEiApQRxBF`, source SHA `aa897d544b653f702a87813ffe2b7549eb4d5598`; comparison to main shows only backend, dependency, workflow and documentation changes, with no frontend app/runtime changes. Automated Production HTTP smoke after deployment_status passed 44/44 checks. The smoke suite blocks cross-origin redirects. Backend CI: 90 passed/2 skipped in SQLite, 92 passed against PostgreSQL; migrations 0001–0010 upgrade/downgrade/reapply and alembic check passed; Docker image builds as non-root `app`; pip-audit reports no known vulnerabilities; pytest warnings-as-errors passes. Main remains unprotected. Backend is not deployed: `VITE_API_BASE_URL` absent. Neon default branch `main` is archived and compute suspended; no SQL revalidation or migrations. OCI/Object Storage and admin MFA production remain unverified. Browser visual/WebGL QA remains pending.

### Implementações integradas
- #142: mocks `useGSAP` corrigidos e ESLint com `--max-warnings=0`.
- #143: `actions/checkout@v7` no Backend CI.
- #144: smoke HTTP bloqueia redirects cross-origin e foi executado por evento real de deployment Production: 44/44 checks aprovados.
- #145: remove python-jose/ecdsa; usa PyJWT com HS256 fixo; cryptography 50.0.2; httpx2; requirements runtime/dev separados; imagem Docker com `USER app`; pip-audit e Dependabot pip.

### Evidências backend
- Backend CI pós-merge: 90 passed/2 skipped no job SQLite, 92 passed no PostgreSQL; alembic check, upgrade/downgrade/reapply e build Docker aprovados.
- `pip-audit`: nenhum advisory conhecido; `pytest -W error`: sem warnings.
- Estado Neon: `0003_autoincrement_ids` é última revisão SQL registrada em 29/11, não revalidada em 13/12 devido branch arquivada/compute suspenso. Não executar migrations.

### Próximos bloqueios reais
1. QA browser desktop/mobile, teclado, reduced motion, contraste, console/network e WebGL.
2. Autorização/custo para reativar Neon e confirmar backup/restore antes de qualquer migration.
3. Hosting FastAPI e endpoint HTTPS; somente depois configurar `VITE_API_BASE_URL`.
4. OCI/Object Storage, round-trip de upload/publicação GLB, admin MFA e recuperação.
5. Configurar branch protection com permissão administrativa.

> **Atualização posterior — 18/12/2026:** o modelo GLB do Playdate citado neste registro histórico foi removido do repositório por corrupção. A referência documenta uma verificação anterior e não representa disponibilidade atual. O visualizador permanece com um cubo procedural de teste até a reexportação e validação de um novo modelo.
