# Relatório de estado — LV_Portfolio

**Data:** 13 de dezembro de 2026  
**Repositório:** [Lvc4br/LV_Portfolio](https://github.com/Lvc4br/LV_Portfolio)  
**Branch principal:** `main`  
**SHA da main consultada:** `42117e3eb8bf5ab6160a2e8abe301da501f0b49f`  
**Produção oficial declarada:** [luca-toniolo.vercel.app](https://luca-toniolo.vercel.app)

## 1. Resumo executivo

A direção do portfólio é **3D × Code × Technical Art**, mantendo desenvolvimento de software e computação gráfica como eixos complementares. A base segue React 19, Vite, JavaScript, CSS, Three.js direto e Vitest.

As etapas 0–24 foram integradas à `main`:
- Etapa 0 — PR #63, merge commit `d317e8a0b4d2de87b9e01246fd7ddf360d2b1281`.
- Etapa 1 — PR #64, merge commit `fcb7bf66bc061c0f2e68cea1d1486dc6eb2a6583`.
- Etapas 2–18 — consolidadas na PR #84, merge commit `49455b97c72154dd1cd7b3a1e55a42090fef64d1`.

A PR #84 incorporou a cadeia de desenvolvimento acumulada, incluindo lazy-load do GLB, narrativa Code-to-Reality, melhorias de conteúdo e filtros, navegação de estudos de caso, robustez/desempenho/acessibilidade do viewer, roadmap Technical Art, auditoria de evidências, especialidades, breakdowns Planetary Scene/Laser Interaction Study/ATEM Mini Pro e o Material & Shader Lab Three.js.

- Etapa 19 — PR #87: Procedural Geometry Lab com `THREE.BufferGeometry`, controles parametrizados, limites seguros, render sob demanda e fallback WebGL acessível.
- Etapa 20 — PR #88: Asset Inspector com hierarquia da cena, informações de malhas, propriedades PBR e identificação de texturas/dimensões disponíveis.
- Etapa 21 — PR #90: Performance Lab com benchmark opt-in e métricas observadas da renderização via `requestAnimationFrame` e `renderer.info`.
- Etapa 22 — PR #92: sincronização de metadados do catálogo público (`GET /api/v1/projects`) para slugs já existentes, mantendo o catálogo local como fallback.
- Etapa 23 — PR #94: cliente de contato centralizado, com origem HTTPS validada, consentimento obrigatório, timeout e confirmação estrita da API; Getform só é usado quando a API não está configurada.
- Etapa 24 — PR #96: revisão estática de segurança e prontidão do backend, registrando controles confirmados e bloqueios operacionais.

## 2. Estado técnico publicado na main

- **Hero:** entrada animada com GSAP, com tratamento de movimento reduzido.
- **Viewer 3D:** carregamento GLB sob demanda, integração do cubo de catálogo, melhorias de desempenho e acessibilidade por teclado.
- **Code-to-Reality:** seção narrativa conectando código e resultado visual.
- **Projetos:** filtros combinados, especialidades e navegação contextual nos estudos de caso.
- **Galerias e estudos de caso:** evidências visuais classificadas; breakdowns adicionados para Planetary Scene, Laser Interaction Study e ATEM Mini Pro, limitados ao que os arquivos demonstram.
- **Material & Shader Lab:** cena Three.js real com `THREE.MeshPhysicalMaterial`, controles para roughness, metalness, clearcoat e emissive intensity, render sob demanda e fallback acessível quando WebGL não está disponível.
- **Procedural Geometry Lab:** malha toroidal deformada gerada via `THREE.BufferGeometry`; parâmetros com limites e testes de geometria.
- **Asset Inspector:** hierarquia (limitada a 100 nós), malhas, vértices/triângulos, materiais PBR e texturas detectadas nos slots padrão.
- **Performance Lab:** benchmark de 2 segundos acionado pelo usuário; taxa de submissão de quadros, duração média da chamada JS de render, draw calls, triângulos, geometrias, texturas e programas.
- **Catálogo público:** Work, Programming, Gallery 3D, detalhes de projeto e metadados SEO sincronizam título, descrição, categoria e imagem dos slugs existentes; em indisponibilidade da API, o catálogo curado local permanece funcional.
- **Contato:** o formulário envia o payload de consentimento para `/api/v1/contact` quando a origem HTTPS está configurada; Getform permanece como canal de fallback somente sem origem de API.
- **Testes:** testes unitários/componentes para comportamentos novos, viewer, filtros, conteúdo, Material Lab, geometria procedural, inspeção de cena e benchmark de desempenho.

## 3. CI e deployment

Execuções de CI concluídas com sucesso:
- PR #84: [run 49035490257](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49035490257).
- Etapa 19 / PR #87: [run 49041339233](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49041339233) — auditorias, lint, 167 testes e os dois builds aprovados.
- Etapa 20 / PR #88: [run 49041618957](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49041618957) — auditorias, lint, testes e os dois builds aprovados.
- Etapa 21 / PR #90: [run 49042032441](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49042032441) — auditorias, lint, testes e os dois builds aprovados.
- Etapa 22 / PR #92: [run 49042530775](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49042530775) — auditorias, lint, testes e os dois builds aprovados.
- Etapa 23 / PR #94: [run 49042866540](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49042866540) — auditorias, lint, testes e os dois builds aprovados.

Os checks do Vercel nas PRs foram **success** e referem-se a Previews. O merge da etapa 19 também gerou check de deploy GitHub Pages bem-sucedido.

**Inspeção Vercel Production (13/12/2026):** o deployment Production READY mais recente é `dpl_Af1PWe8MH3ENF6fdKSD7Q6EC9sGn`, commit `82913bd8e601bd15a007727aa6e2075bb202c5fd` (`test: cover secure contact API submission`), com alias `luca-toniolo.vercel.app`. A `main` atual está em `42117e3eb8bf5ab6160a2e8abe301da501f0b49f`; a consulta por esse SHA não encontrou deployment Production. Portanto, a etapa 23 (hardening do contato) e atualizações documentais posteriores ainda não foram confirmadas em Production. Nenhum deploy/promoção foi acionado nesta revisão.

**Não foi confirmado que a Production do Vercel já publicou o SHA atual da main.** O check de Preview não deve ser confundido com deployment de produção. Ainda é necessário verificar o deployment Production e executar smoke tests nas rotas reais.

Não foi realizada inspeção visual manual completa em navegador/dispositivos nesta atualização. CI verde não substitui QA visual.

## 4. Backend e integração full-stack

A revisão estática de segurança está documentada em [BACKEND-SECURITY-READINESS-REVIEW-2026-12-12.md](BACKEND-SECURITY-READINESS-REVIEW-2026-12-12.md). Ela não substitui testes em infraestrutura real.

O backend FastAPI permanece no repositório, mas **não está implantado em produção nem integrado completamente ao frontend**.
- PostgreSQL/Neon provisionado; migrations 0001–0003 constam como aplicadas na documentação.
- Migrations 0004–0009 exigem revisão, backup verificável, rollback e autorização antes de aplicação.
- OCI VM, DNS, TLS, Nginx e Object Storage não estão confirmados como provisionados.
- O catálogo frontend permanece majoritariamente local/estático; integração remota é parcial/condicional.
- O formulário de contato mantém fallback atual; a integração definitiva com API ainda é pendência.
- Não expor API administrativa; não inserir credenciais em variáveis VITE ou bundles do browser.

## 5. Pendências para V1.0.0

1. Confirmar deployment Production no Vercel para o SHA atual da `main` e realizar smoke tests.
2. Fazer QA visual desktop/mobile: navegação, filtros, rotas de projeto, GLB `assets/cubo.glb`, teclado, `prefers-reduced-motion` e fallback WebGL.
3. Fazer QA visual manual do Procedural Geometry Lab e Asset Inspector em desktop/mobile, incluindo GLB com múltiplas malhas, materiais e texturas.
4. Revisar segurança e operação do backend: CORS, rate limit, logs, privacidade, retenção/exclusão, MFA, segredos e política de uploads.
5. Revisar migrations 0004–0009; preparar backup e rollback; não aplicar no Neon principal sem autorização.
6. Definir e aprovar hosting do backend; não provisionar recursos pagos nem alterar orçamento sem autorização.
7. Completar integração de novos projetos após evolução do schema; integrar detalhes de versões de modelos GLB e formulário de contato à API com validação, estados de erro/loading e fallback local.
8. Criar painel administrativo privado, com MFA, CRUD, inbox e auditoria; nenhuma credencial administrativa no frontend público.
9. Fazer QA visual do Performance Lab em diferentes dispositivos e revisar a metodologia de medição; não apresentar o tempo JS como tempo de GPU.
10. Revisar PT/EN, CV, SEO, canonical/OG após decisão explícita do domínio, acessibilidade e performance.

## 6. PRs e governança

- PR #84 foi mesclada e consolida as etapas 2–18.
- PR #87 (etapa 19), #88 (etapa 20), #90 (etapa 21), #92 (etapa 22), #94 (etapa 23) e #96 (etapa 24) foram mescladas após CI verde.
- PR #86 atualizou o relatório anterior; esta PR documental registra o estado após a etapa 24.
- PRs antigas encadeadas das etapas 2–17 foram fechadas após a integração consolidada para evitar filas duplicadas.
- PR #80 é um relatório antigo baseado em SHA anterior e não representa mais o estado atual; será substituída por esta atualização.
- PR #74 (formulários de Issues) é independente e permanece para revisão separada.
- PRs paralelas #62, #60, #56, #57 e #8 exigem triagem independente; não foram consideradas integradas por esta publicação.
- Issue [#85 — Roadmap V1.0.0](https://github.com/Lvc4br/LV_Portfolio/issues/85) acompanha as fases de backend, integração, Technical Art e aceite.

## 7. Restrições preservadas

- React 19 + Vite + Three.js direto + Vitest.
- Não usar React Three Fiber, Drei ou Tailwind.
- Preservar `threeViewerEngine.js`.
- Animação apenas GSAP e `@gsap/react`; respeitar `prefers-reduced-motion`.
- Não inventar métricas, processos, competências ou resultados.
- Não aplicar migrations no Neon, provisionar infraestrutura paga ou habilitar cobranças sem autorização explícita.
- Manter o site funcional mesmo quando o backend estiver indisponível.
- Não considerar Preview como Production nem CI verde como QA visual.

## 8. Links

- [Repositório](https://github.com/Lvc4br/LV_Portfolio)
- [PR #84 — integração das etapas 2–18](https://github.com/Lvc4br/LV_Portfolio/pull/84)
- [PR #87 — Procedural Geometry Lab](https://github.com/Lvc4br/LV_Portfolio/pull/87)
- [PR #88 — Asset Inspector](https://github.com/Lvc4br/LV_Portfolio/pull/88)
- [PR #90 — Performance Lab](https://github.com/Lvc4br/LV_Portfolio/pull/90)
- [PR #92 — sincronização da API pública](https://github.com/Lvc4br/LV_Portfolio/pull/92)
- [PR #94 — cliente de contato seguro](https://github.com/Lvc4br/LV_Portfolio/pull/94)
- [PR #96 — auditoria de prontidão do backend](https://github.com/Lvc4br/LV_Portfolio/pull/96)
- [Revisão de segurança do backend](BACKEND-SECURITY-READINESS-REVIEW-2026-12-12.md)
- [Issue #85 — Roadmap V1.0.0](https://github.com/Lvc4br/LV_Portfolio/issues/85)
- [Pull requests](https://github.com/Lvc4br/LV_Portfolio/pulls)
- [GitHub Actions](https://github.com/Lvc4br/LV_Portfolio/actions)

---
*Fotografia do estado do repositório em 12/12/2026, após a etapa 21. Atualizar após QA, confirmação do deployment Production e próximas integrações.*


## 9. Atualização de continuidade — 13/12/2026

A revisão da PR #84 confirmou o merge efetivo em 12/12/2026 (merge commit `49455b97c72154dd1cd7b3a1e55a42090fef64d1`). A PR consolida a cadeia acumulada das etapas 2–18; essas entregas fazem parte da main e não devem ser contabilizadas como pendentes. A main verificada nesta atualização é `42117e3eb8bf5ab6160a2e8abe301da501f0b49f`, após a PR #98.

### Preflight estático adicional das migrations 0004–0009

Foi feita leitura estática dos seis arquivos Alembic em `backend/alembic/versions`; nenhuma conexão com Neon e nenhuma migration foram executadas.

- `0004`: acrescenta metadados e índices de slug/status; faz backfill de slug e timestamp antes de impor NOT NULL.
- `0005`: cria versões imutáveis, constraints de formato/status/tamanho e índice parcial para uma versão ativa por asset.
- `0006`: concede permissões de runtime somente se a role `portfolio_admin` existir; não altera roles ausentes.
- `0007`: cria sessões revogáveis e eventos de auditoria e concede grants condicionais à role administrativa.
- `0008`: adiciona referência opcional de entidade aos eventos de auditoria.
- `0009`: cria credenciais MFA cifradas e digests de códigos de recuperação, restringindo grants de PUBLIC e da role pública.

**Pontos que ainda exigem verificação em ambiente isolado antes de qualquer aplicação:** confirmar nomes reais das sequences PostgreSQL usados em #0009; validar grants efetivos e ownership de tabelas/sequences para as roles reais; testar upgrade e downgrade da cadeia completa em cópia restaurada de Neon; verificar a compatibilidade do índice parcial em todos os dialetos usados nos testes; e conferir que a role administrativa tem somente os privilégios necessários. A inspeção de arquivos não comprova o estado real do banco.

### Estado de publicação

- Vercel Production mais recente conhecido: deployment `dpl_Af1PWe8MH3ENF6fdKSD7Q6EC9sGn`, estado READY, mas baseado em commit anterior à etapa 23.
- Alias oficial: `https://luca-toniolo.vercel.app`.
- A main atual ainda não tem deployment Production confirmado nesta auditoria.
- Nenhum deploy, promoção, migration, provisionamento ou alteração de billing foi executado.

### Próxima ordem de execução

1. QA visual e funcional local/Preview (desktop, mobile, teclado, reduced motion, fallback WebGL e `assets/cubo.glb`).
2. Preflight isolado das migrations e runbook de backup/restore/rollback.
3. Resolver contrato completo de projetos e fluxo de assets, sem ativar migrations em produção.
4. Definir hosting e controles operacionais antes de provisionar backend.
5. Solicitar autorização específica antes de deploy Production, migrations ou recursos pagos.


## 10. Fotografia operacional atual — após PR #129 (13/12/2026)

> Esta seção é a referência atual e substitui os SHAs, estados de publicação e listas de pendências anteriores deste relatório. As seções anteriores são histórico.

### Repositório e automação

- `main`: `8e0ed6c62c71e2a8849a5ed55d285454812c6a19` (PR #129 integrada).
- PR #127: limite Nginx ajustado para 110 MiB, acima do limite de arquivo GLB de 100 MiB da API, permitindo overhead multipart.
- PR #128: testes de regressão confirmam o limite de upload e que a API administrativa permanece somente em loopback/não é encaminhada pelo proxy público; README corrigido sobre migrations 0004–0010.
- PR #129: checklist formal de aceite V1.0.0 em `docs/V1-RELEASE-QA-ACCEPTANCE-CHECKLIST.md`.
- CI frontend #1215: sucesso no SHA da main.
- GitHub Pages #136: build e deploy concluídos com sucesso.
- Nenhuma PR aberta referente a essas três entregas; a PR #129 foi integrada por squash.

### Publicação

- Vercel Production alias `luca-toniolo.vercel.app`: deployment READY `dpl_h8bnEsh15R7i6w5vRwpPkc4HyYoA`, mas ainda no SHA antigo `9061335a061a1d8f3eed5ae5404c6d5b390f5609`.
- Preview da PR #129 foi READY no SHA `d3c4daf4b56ca700b8d329c3b6d059e5ad896255`; isso não promoveu Production.
- Check Vercel para o merge SHA atual reportou rate limit de deployment com janela de 24 horas. Não houve upgrade, cobrança ou tentativa de contornar o limite.
- QA visual e funcional em navegador/dispositivo real continua pendente; CI, preview e smoke HTTP não comprovam renderização WebGL nem acessibilidade prática.

### Backend, banco, assets e governança

- FastAPI, API pública/privada, catálogo de modelos, versionamento e adaptador de storage existem no repositório e têm testes automatizados; deployment de produção e operação real continuam não confirmados.
- Neon principal: migrations 0001–0003 constam como aplicadas na documentação; 0004–0010 foram validadas em ambientes isolados de CI, mas não aplicadas ao Neon principal.
- OCI VM, DNS, TLS, Redis operacional e buckets Object Storage não estão confirmados como provisionados. Upload/ativação/publicação GLB e MFA não foram validados ponta a ponta em infraestrutura real.
- Branch `main` consultada com `protected=false`; proteção e required checks não foram configurados nesta sessão. A integração atual não permite concluir a configuração administrativa com segurança.
- Nenhum deploy Production, migration no Neon principal, provisionamento pago, alteração de secret ou mudança de billing foi executado.

### Bloqueadores para V1.0.0

1. QA visual/funcional real: desktop/mobile, rotas, teclado/foco, reduced motion, WebGL/fallback, cubo GLB e console/rede.
2. Atualizar Production para o SHA aprovado quando o rate limit permitir e repetir smoke tests no domínio oficial.
3. Definir e aprovar hosting do backend; implantar e validar HTTPS, health/readiness, CORS, rate limit, logs e contato.
4. Fazer backup verificável, restore isolado, revisão de grants e rollback antes de qualquer migration; autorização explícita necessária para Neon principal.
5. Validar upload → ingestão privada → revisão → ativação/versionamento → publicação → checksum → carregamento no viewer.
6. Provisionar e validar admin privado com MFA, recuperação, sessão e auditoria; sem expor a API administrativa.
7. Configurar proteção de branch e required checks em `main`.

Checklist detalhado e estados por item: [V1.0.0 QA acceptance checklist](V1-RELEASE-QA-ACCEPTANCE-CHECKLIST.md).


## 11. Verificação operacional adicional — 13/12/2026 (após PR #133)

- `main` consultada: `c5a754dc5dfb19b90aa25002a29ae9906f7140ab`.
- CI frontend #1225 (`49170532811`), Backend CI #669 (`49170532897`) e GitHub Pages #140 (`49170532770`) concluíram com sucesso nesse SHA. O Backend CI passou nos jobs de testes/build Docker e integração PostgreSQL, incluindo migrations em banco efêmero, grants, downgrade e reaplicação.
- Vercel Production está `READY` no deployment `dpl_BcLBiwVBzxSb5HzVo9TT4dMzAcg8`, SHA `87e5736f46165eb04a4018f7fb381454e3f292e3`. A comparação entre esse SHA e a main atual mostra uma única diferença: `.github/workflows/backend-ci.yml` (inclusão de `workflow_dispatch`). Portanto, o código da aplicação publicado corresponde ao mesmo código-fonte da main; o commit de produção apenas não contém essa alteração de workflow.
- Smoke HTTP independente via Vercel: raiz, robots.txt, sitemap.xml, as 33 rotas listadas no sitemap, três aliases (`/3d`, `/programacao`, `/work/ux-ui`), rota dinâmica de catálogo e asset GLB público `/models/inbox/gameboy.glb` responderam HTTP 200; rota inexistente de teste respondeu HTTP 404. O GLB público informou `model/gltf-binary`.
- A raiz entregou HTML com title, description, canonical e metadados Open Graph/Twitter. O sitemap e robots foram obtidos com HTTP 200.
- Observação: o arquivo-fonte `assets/cubo.glb` é importado pelo Vite com `?url` em `src/pages/Home.jsx` e `src/lib/assetLibrary.js`; `/assets/cubo.glb` não é um endpoint público estável e respondeu 404. Não usar esse caminho literal como smoke test; validar o URL gerado pelo build e o render real no navegador. Isso não substitui QA WebGL.
- Nenhuma alteração em Production, banco, secrets, infraestrutura ou billing foi feita nesta etapa.


## Read-only operational inspection — 13/12/2026

- Neon project `lv-portfolio-db` (`restless-pond-53230465`) was found. Its sole `main` branch (`br-still-queen-b6c41rus`) is `archived` since 2026-12-13 01:29 UTC, is default/primary and is not protected. The compute is suspended/idle since 2026-11-30; database `portfolio` and roles `portfolio_owner`, `portfolio_app`, `portfolio_admin`, and `portfolio_public` exist. No SQL query, unarchive, compute wake, role change, migration or billing action was performed. As a result, migration state cannot be independently queried in this pass; the documented 0001–0003 state remains unverified against a live connection.
- Vercel Production environment variable names (values not decrypted) are `VITE_NEXO_SITE_ID`, `VITE_NEXO_COLLECT_URL` and `VITE_SITE_URL`. `VITE_API_BASE_URL` is absent, confirming the frontend is not configured to consume the FastAPI backend in Production.
- Vercel runtime error aggregation returned no runtime errors in the last 24 hours. Error/fatal runtime-log query returned no entries in the last 30 minutes. This is limited to the available Hobby-plan retention and does not replace browser console/network QA.
- Vercel Security Review findings endpoint returned HTTP 404 for this project; no conclusion of zero security findings can be made from that endpoint.
- No production resources were resumed or modified. The archived Neon branch must not be unarchived or have compute awakened until cost/operational impact is reviewed and explicitly approved.
