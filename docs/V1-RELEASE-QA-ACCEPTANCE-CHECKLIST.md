# V1.0.0 release QA acceptance checklist

**Purpose:** provide a repeatable, evidence-based release gate for the portfolio. A passing CI run, HTTP 200 response, or successful static build is not a substitute for browser-based acceptance.

**Current baseline:** main `f533bdb2fd9e5eb7fd2699871dc876d89881cc32` (19/12/2026). Production frontend deployment `dpl_B7JTffFSovdC9sXViudTst9MoozU` is READY and carries the official aliases. The commit includes the removal of the provisional cube from Home and documentation-only production status corrections. PR #283 and PR #284 passed CI before merge. The current production deployment is verified as READY; browser-based smoke/visual QA has not been rerun against this exact deployment. `VITE_CONTACT_ENABLED=false` remains set in Production. The public API deployment is READY at build/deploy level only; runtime health, readiness, CORS and PostgreSQL persistence remain unverified. Neon main remains at `0003_autoincrement_ids`; migrations `0004–0011` are pending, and no current restorable backup has been verified. The Vercel Admin API project has public aliases, SSO/password protection disabled and required admin secrets absent; startup should fail closed, and this is not an approved private deployment. User confirms the 3D viewer itself works; definitive GLB and device-specific validation remain pending. Main protection and release tag criteria remain unresolved.

## 1. Release evidence rules

For each check, record:
- result: `PASS`, `FAIL`, or `BLOCKED`;
- date/time and tested commit/deployment URL;
- browser and version, OS, viewport, and device class;
- evidence link (screenshot, short recording, test log, or sanitized request/response);
- issue number for every failure or blocker.

Do not mark a check PASS based only on source inspection or an automated DOM test when the behavior requires a real browser, GPU, assistive technology, or production service.

## 2. Frontend browser acceptance

| ID | Check | Acceptance criteria | Current status |
|---|---|---|---|
| FE-01 | Direct route loading | Home, work index, every published project detail, academic, experience, and lab pages load directly and after refresh; no unintended 404 or blank screen. | PARTIAL — Production HTTP smoke #656 passed 43/43 checks on main `4babbbb` (routes, assets and expected 404); browser refresh/render QA still blocked |
| FE-02 | Navigation | Desktop and mobile navigation open/close correctly; active section is accurate; Escape closes overlays; focus remains usable. | PASS — Chrome 159 / Ubuntu 26.04.1: desktop route navigation and active states verified; mobile menu opens with Enter, closes with Escape, and retains a visible focus outline. |
| FE-03 | Responsive layout | Test at 360, 390, 768, 1024, 1440 px widths; no horizontal overflow, clipped controls, or unreadable text. | PARTIAL — Estufa detail measured at `clientWidth === scrollWidth` at 360/390/768/1024/1440 px; `/work` and `/lab` also checked at 400 px. Full route-by-route visual review remains pending. |
| FE-04 | Keyboard | All links, buttons, dialogs, galleries, and viewer controls are reachable; visible focus; logical order; no keyboard trap. | PARTIAL — mobile menu keyboard activation, Escape dismissal, and visible focus verified; all remaining links, dialogs, gallery controls and viewer controls still require keyboard-only review. |
| FE-05 | Reduced motion | Enable OS `prefers-reduced-motion: reduce`; nonessential motion is removed/reduced and no scroll/pin interaction blocks navigation. | PARTIAL — Chrome DevTools emulation set `prefers-reduced-motion: reduce`; `matchMedia` returned true, `.reveal` animation duration resolved to 0.01ms, iteration count to 1, and root scroll behavior to `auto` on homepage. Other routes and pinned/scroll interactions still require review. |
| FE-06 | Themes and contrast | Review light/dark themes (where supported), text contrast, focus contrast, disabled states, and error/success messages. | PARTIAL — light/dark toggle visibly switches themes; formal WCAG contrast/focus/disabled-state measurements remain pending. |
| FE-07 | Contact form | Validate required fields, invalid email, pending, success, API unavailable, timeout, duplicate submission, and accessible announcements. | BLOCKED — `VITE_CONTACT_ENABLED=false` está configurada em Production e o formulário permanece desativado. A API pública tem deployment Vercel READY, mas health/readiness, CORS, rate limiting e persistência não foram validados; migrations 0004–0011 ainda estão pendentes. Nenhuma submissão real foi feita. |
| FE-08 | Content and links | Check all project titles, descriptions, attribution, source links, social links, mail link, and external-link behavior; no placeholder claims. | PARTIAL — checked TCC/NSA wording, CV, privacy notice and Estufa gallery. TCC, Nexo and SFI still use typographic visual-label panels rather than repository screenshots; the corresponding repository trees contain no image assets, so no media was fabricated. Full project/link audit remains pending. |
| FE-09 | SEO and crawler files | Confirm canonical, title/description, Open Graph, robots, sitemap, and route-specific metadata on the actual production deployment. | PARTIAL — root title/description/canonical/OG plus robots and sitemap verified over HTTP; route-specific metadata still requires separate assertions |
| FE-10 | Browser console/network | No uncaught exceptions, failed required assets, unexpected 4xx/5xx, or repeated warnings during core flows. | PARTIAL — contact document returned 200; required JS/CSS/fonts returned 200/304; telemetry returned 202; no unexpected 4xx/5xx observed. Estufa route had no console errors. The Lab route logged WebGL context-creation errors in this sandbox and displayed the fallback. Vercel reported no runtime-error clusters or error/fatal logs in the latest 30-minute window. |

## 3. Three.js / GLB acceptance

| ID | Check | Acceptance criteria | Current status |
|---|---|---|---|
| 3D-01 | WebGL startup | Viewer initializes on a supported desktop and mobile browser; clear fallback appears when WebGL/context creation fails. | PARTIAL — user confirms the viewer itself works. The earlier Vercel sandbox could not create a WebGL context (`EGL_BAD_MATCH`) and showed the fallback; independent GPU/browser verification remains pending. The missing definitive GLB is tracked separately under 3D-02. |
| 3D-02 | Definitive GLB | The approved final GLB loads, is centered, framed, lit, and fully visible at landscape, square, and portrait aspect ratios. | BLOCKED — definitive model is not yet available; model-specific animation and presentation cannot be validated. |
| 3D-03 | Camera resize | Resize/orientation changes preserve the model in frame; no clipping or sudden invalid camera position. | BLOCKED — real browser/GPU test not recorded |
| 3D-04 | Controls | Pointer/touch orbit and zoom work; keyboard arrows, +/-, and Home work; controls do not hijack page scrolling. | BLOCKED — real browser/GPU test not recorded |
| 3D-05 | GLB edge cases | Test missing URL, 404, invalid GLB, unsupported content, slow network, and oversized model; each fails safely with actionable feedback. | BLOCKED — real browser/GPU test not recorded |
| 3D-06 | Lifecycle | Navigate away/back and repeatedly open/close viewer; no persistent RAF loop, duplicate canvas, or unbounded GPU resource growth. | BLOCKED — real browser/GPU test not recorded |
| 3D-07 | Performance | Record model size, load time, FPS, draw calls, triangles, memory counters, and mobile behavior on representative hardware. | BLOCKED — device measurements not recorded |

## 4. Backend and operational acceptance

| ID | Check | Acceptance criteria | Current status |
|---|---|---|---|
| BE-01 | Public API | Production HTTPS health/readiness, CORS allowlist, rate limiting, and contact submission verified end-to-end. | BLOCKED — a PR #277 substitui a dependência Redis por rate limiting PostgreSQL; a migration 0011 ainda não foi aplicada. Rewrites para `/health`, `/ready` e `/api/*` estão no código, mas o runtime precisa ser redeployado e validado após aprovação das migrations. |
| BE-02 | Admin isolation | Admin API reachable only via approved private path/SSH tunnel; no public proxy, DNS, or firewall exposure. | BLOCKED — o repositório define API administrativa privada por rede/túnel SSH, mas não há host privado validado. O projeto Vercel `luca-toniolo-admin-api` tem aliases públicos, proteção SSO/senha desativada e secrets administrativos obrigatórios ausentes; o startup deve falhar fechado. Não provisionar secrets nesse projeto nem anunciar o painel como funcional. |
| BE-03 | Database migration | Exact target branch/database identified; migrations 0004–0010 reviewed; backup restored into isolated DB; upgrade and rollback rehearsed; explicit approval recorded. | BLOCKED — Neon principal continua em `0003_autoincrement_ids`; migrations 0004–0011 não foram aplicadas. O único snapshot manual identificado é de 30/11/2026 e é antigo demais para comprovar recuperação atual. A criação de snapshot recente foi recusada pelo limite do serviço. Backup restaurável, ensaio isolado e aprovação explícita da janela continuam pendentes. Nenhuma migration foi aplicada. |
| BE-04 | Object storage | Private ingest and public-read publish buckets verified; IAM least privilege; no public ingest/listing; lifecycle/retention defined. | BLOCKED — OCI resources not confirmed |
| BE-05 | GLB publishing | Upload → validation → private ingest → approval/activation → checksum/size verification → public delivery → viewer load all pass. | BLOCKED — end-to-end infrastructure test not performed |
| BE-06 | Admin MFA | Private admin login, TOTP, replay rejection, one-time recovery code, logout revocation, backup and recovery procedures tested. | BLOCKED — production MFA not provisioned |
| BE-07 | Backup/restore | Encrypted backup, isolated restore, documented RPO/RTO, retention, and recovery ownership verified. | BLOCKED — operational evidence absent |
| BE-08 | Privacy and abuse | Contact retention/deletion, audit log retention, rate limits, abuse monitoring, and privacy notice aligned and tested. | BLOCKED — operational policy/evidence absent |

## 5. Publication and repository governance

| ID | Check | Acceptance criteria | Current status |
|---|---|---|---|
| REL-01 | GitHub Actions | Frontend CI, backend CI, and Pages deployment pass on the exact release commit. | PARTIAL — Frontend CI #50408013363 passou lint, testes, build de produção e build Pages; Backend CI #50408013346 passou testes, migrations em Postgres isolado, grants, Compose, smoke do Nginx privado, build da imagem e auditoria de dependências. Falta registrar CI/Pages no SHA final de release após merge. |
| REL-02 | Vercel Production | Production deployment uses the release commit; deployment state READY; domain and all smoke tests match the release. | PARTIAL — deployment `dpl_B7JTffFSovdC9sXViudTst9MoozU` READY no SHA `f533bdb2fd9e5eb7fd2699871dc876d89881cc32` com aliases oficiais. Não há smoke HTTP/browser executado contra este deployment exato; repetir validação no domínio oficial. |
| REL-03 | Branch protection | `main` requires PR review/approval policy, required CI checks, and prohibits force-push/deletion. | BLOCKED — GitHub reports `main.protected=false` |
| REL-04 | Release artifact | Version/tag, changelog, rollback target, release notes, and verified production URL recorded. | BLOCKED — no V1.0.0 release tag |

## 6. Exit criteria

V1.0.0 may be declared only when:
1. All FE and 3D checks are PASS with browser/device evidence, or explicitly documented and approved deferrals that do not compromise core use or accessibility.
2. The published production frontend matches the reviewed release commit.
3. Backend, database, admin, and GLB workflows required by the published feature set pass in the intended production environment. If these capabilities are intentionally deferred, remove/disable claims and entry points that imply they are operational.
4. No critical/high security issue remains open; backup/restore and incident recovery are documented.
5. Branch protection and required checks are active.
6. A release tag and rollback plan are recorded.

## 7. Explicit non-actions

This checklist does not authorize production migrations, cloud provisioning, paid upgrades, secret changes, public Admin API exposure, or production deployment. Each requires its own reviewed plan and explicit authorization.


## 8. Production HTTP evidence update — 13 Dec 2026

- Production deployment: `dpl_BcLBiwVBzxSb5HzVo9TT4dMzAcg8`, READY, source SHA `87e5736f46165eb04a4018f7fb381454e3f292e3`. Current main SHA `c5a754dc5dfb19b90aa25002a29ae9906f7140ab` differs only in `.github/workflows/backend-ci.yml`; application source is equivalent.
- All 33 sitemap routes were individually fetched and returned HTTP 200. Root, `robots.txt`, `sitemap.xml`, three legacy aliases, dynamic catalog fallback and `/models/inbox/gameboy.glb` also returned HTTP 200. The GLB response content type was `model/gltf-binary`. An intentionally nonexistent route returned HTTP 404.
- Root HTML contains title, description, canonical and Open Graph/Twitter metadata. robots and sitemap both returned HTTP 200.
- The canonical cube source `assets/cubo.glb` is imported by Vite using `?url`; the literal URL `/assets/cubo.glb` is not a stable public endpoint and returns 404. The app uses the Vite-generated asset reference. Browser verification of the actual loaded model and WebGL render remains BLOCKED.
- No browser/device visual QA was performed. All FE/3D browser and operational checks remain blocked or partial as shown above.


## 9. Documentation merge follow-up — 13 Dec 2026

- PR #134 was merged as `143bd8a81262a6de1a632f2c7c32b72c1b107ea3` (documentation-only).
- Post-merge main CI #1226 (`49171562925`) and GitHub Pages #141 (`49171562936`) both completed successfully on the merge SHA.
- This documentation-only merge does not change the application source validated against the Production deployment SHA recorded in section 8.


## Read-only operational inspection — 13/12/2026

- Neon project `lv-portfolio-db` (`restless-pond-53230465`) was found. Its sole `main` branch (`br-still-queen-b6c41rus`) is `archived` since 2026-12-13 01:29 UTC, is default/primary and is not protected. The compute is suspended/idle since 2026-11-30; database `portfolio` and roles `portfolio_owner`, `portfolio_app`, `portfolio_admin`, and `portfolio_public` exist. No SQL query, unarchive, compute wake, role change, migration or billing action was performed. As a result, migration state cannot be independently queried in this pass; the documented 0001–0003 state remains unverified against a live connection.
- Vercel Production environment variable names (values not decrypted) are `VITE_NEXO_SITE_ID`, `VITE_NEXO_COLLECT_URL` and `VITE_SITE_URL`. `VITE_API_BASE_URL` is absent, confirming the frontend is not configured to consume the FastAPI backend in Production.
- Vercel runtime error aggregation returned no runtime errors in the last 24 hours. Error/fatal runtime-log query returned no entries in the last 30 minutes. This is limited to the available Hobby-plan retention and does not replace browser console/network QA.
- Vercel Security Review findings endpoint returned HTTP 404 for this project; no conclusion of zero security findings can be made from that endpoint.
- No production resources were resumed or modified. The archived Neon branch must not be unarchived or have compute awakened until cost/operational impact is reviewed and explicitly approved.


## 10. Baseline e CI pós-PR #136 — 13 Dec 2026

- Main SHA: `e972579993f96800756ff19e12445a572be876ae`; Frontend CI #1231 (`49172081631`) e GitHub Pages #143 (`49172081716`) passaram.
- Vercel Production READY: `dpl_3UhmuBj2TFdJyDwozaxomy5vTCRF`, source SHA `09c6fad1a3f9f799fb7779a9d5284510f7c82be2`; somente documentação difere até a main atual.
- HTTP smoke independente: 33/33 URLs do sitemap, root, robots, sitemap, aliases, fallback dinâmico e GLB público responderam 200; rota inexistente respondeu 404.
- Backend/Neon/OCI/admin continuam bloqueados conforme seção 8 e docs de prontidão. Não executar migrations nem reativar Neon sem aprovação específica.


## 11. Smoke regression automation — 13 Dec 2026

- PR #137 adicionou testes locais de regressão para o script HTTP: cenário saudável e asset de entrada ausente.
- PR #138 adicionou tratamento de timeout/falha de rede, mantendo relatório JSON e status não zero.
- CI PR #137, CI pós-merge #137, CI PR #138 e CI pós-merge #138 passaram. O smoke real anteriormente executado continua limitado a HTTP; browser/WebGL permanece BLOCKED.


## 12. Production smoke automation — 13 Dec 2026

- `npm run smoke:production` documentado no README.
- Testes locais cobrem site saudável, assets, sitemap, aliases, GLB, 404 esperado, asset ausente e falha de rede/timeout.
- Workflow agendado diariamente, executável manualmente e acionado após `deployment_status` bem-sucedido para ambiente Production. A execução por evento de provedor ainda não foi observada.
- CI pós-merge #49173584234 passou; Pages pós-PR #140 aguardava conclusão. Esses testes não alteram os gates de browser/WebGL.


## 13. Backend security gate — 13 Dec 2026

- PR #145 corrigiu 10 advisories iniciais; pip-audit atual retorna `No known vulnerabilities found`.
- JWT migrou para PyJWT com HS256 explícito; teste de algoritmo `none` rejeitado.
- Docker runtime usa usuário não-root `app`; dependências de teste isoladas em `requirements-dev.txt`.
- CI pós-merge: 90 passed/2 skipped SQLite, 92 passed PostgreSQL; migration chain upgrade/downgrade/reapply, alembic check, Compose e Docker build aprovados.
- Backend ainda NÃO está implantado nem conectado ao frontend; os gates operacionais continuam BLOCKED.

> **Atualização posterior — 18/12/2026:** o modelo GLB do Playdate citado neste registro histórico foi removido do repositório por corrupção. A referência documenta uma verificação anterior e não representa disponibilidade atual. O visualizador permanece com um cubo procedural de teste até a reexportação e validação de um novo modelo.



## 14. Atualização de evidências após PRs #239 e #240 — 18/12/2026

- Main/release candidate: `3a74afe07a9e0d3f1f98a32a9157af5d5bbe7260`.
- PR #239 integrou assets e descrições de projetos revisadas com base nas fontes; esclareceu o estado de TCC/NSA e incorporou o diagrama lógico original de hardware da Estufa. O diagrama é preliminar e não equivale a esquema elétrico validado.
- PR #240 corrigiu a documentação do formulário para refletir o envio somente à API própria, sem fallback Getform, e alinhou títulos/descrições de Sobre e Contato ao PT-BR.
- Frontend CI #1750 (run `50218054134`) concluiu com sucesso no SHA acima. GitHub Pages #270 (run `50218054105`) concluiu build e deploy com sucesso; URL publicada: https://lvc4br.github.io/LV_Portfolio/.
- O check de Vercel para o commit permanece em failure com destino de build rate limit do plano Hobby. Não é evidência de erro de compilação do código, mas a publicação oficial em Vercel não foi confirmada para este SHA.
- Esta atualização **não** muda os estados de aceitação manual: FE-02 a FE-06, FE-08 e FE-10, e todos os itens 3D-01 a 3D-07 permanecem BLOCKED até evidência de navegador/dispositivo real. FE-07 e gates de backend continuam bloqueados pela API ainda não operacional. O deploy de Pages não substitui QA visual, GPU/WebGL ou teste com tecnologia assistiva.
- Não houve upgrade de plano, alteração de secrets, provisionamento de cloud, migração de banco ou mudança de backend.


## 15. Evidências pós-merge PR #241 — 18/12/2026

- Main atualizada: `1c71b8e5ef937ee94d1bf2426ce2c0e2f5922509` (merge squash da PR #241, documentação de QA).
- O deployment de Production da Vercel está `READY` para este SHA: deployment `dpl_3cxpBu6hzoaQ1AMCjir6x9cAatH9`; alias oficial informado no projeto: https://luca-toniolo.vercel.app. Isto confirma publicação do commit documental mais recente; não substitui testes visuais de browser.
- A PR #241 teve CI completo aprovado (run #1751): lint, testes, build de produção e verificação de subpath Pages.
- CI pós-merge #1752 e GitHub Pages #271 foram iniciados no SHA atual; resultados serão registrados somente após conclusão.
- FE-02 a FE-06, FE-08, FE-10 e 3D-01 a 3D-07 continuam BLOCKED por ausência de evidência real de browser/dispositivo/GPU/assistive tech. FE-07 e BE-01 a BE-08 permanecem bloqueados conforme condições operacionais documentadas.
- Nenhuma alteração de secrets, infraestrutura paga, banco de dados, migrações ou backend foi feita.


## 16. Frontend route correction and Production verification — 18 Dec 2026

- PR #245 corrigiu a coleção “Software & Engenharia” na página inicial: o destino inválido `/work/software` foi substituído pela rota existente `/work/code`.
- Foi adicionado teste de regressão em `Highlights.test.jsx` para garantir que a coleção continue apontando para o índice publicado.
- PR #245 CI #1761 passou: auditorias de dependências, lint, testes, build de produção e build de subpath Pages. O merge foi integrado em `abfcd7c7a69b9707dde77a3baaf5d2cc656f9675`.
- CI pós-merge #1762 passou com 232 testes em 36 arquivos, lint, auditorias e builds.
- Vercel Production deployment `dpl_EF6Y6GMJbY5cbtLAKDEUoaFxuMsT` está READY no SHA exato e recebeu o alias oficial `https://luca-toniolo.vercel.app`.
- Production HTTP smoke #628 passou 43/43 verificações: páginas, rotas publicadas, assets, robots/sitemap e rota inexistente com 404 esperado.
- GitHub Pages workflow #275: build, validação, artefato e upload passaram; o job de deploy ainda estava queued na última consulta.
- A consulta agregada do Vercel não encontrou runtime errors na janela de uma hora consultada. Isso não substitui console/network de navegador.
- Nenhuma alteração foi feita em backend, API, banco, secrets, infraestrutura ou billing.
- Permanecem bloqueados os testes visuais reais de navegação, responsividade, teclado, reduced motion, contraste, console/network e WebGL/GLB em navegador/dispositivo/GPU. O formulário permanece intencionalmente indisponível enquanto a API própria não estiver publicada.


## 17. CV confidentiality and current frontend baseline — 18 Dec 2026

- PR #247 ajustou a página de currículo para não atribuir ao cargo na EGT entregas específicas de automação Python que ainda não foram confirmadas para divulgação.
- O GED e o link para `Lvc4br/Gerenciador-de-dados` foram removidos do currículo público. GED e Ponte permanecem identificados apenas como trabalhos profissionais da EGT, sem código, documentação interna, demonstração ou oferta comercial.
- As competências Python continuam listadas como habilidades; projetos pessoais/independentes permanecem separados da experiência profissional.
- Testes de regressão garantem que a descrição não volte a atribuir entregas não verificadas à EGT e que o GED não reapareça como projeto público no CV.
- PR #247 CI #1764 passou com 234 testes em 36 arquivos, lint, auditorias e builds. Merge commit: `71b2fe404c6aae6d7e0316f3614dcdde04beb415`.
- CI pós-merge #1767 passou; GitHub Pages #277 concluiu build e deploy; Vercel Production `dpl_G4zCYwr6iZVS8rXqvfFE81nGCepV` está READY no mesmo SHA.
- Production HTTP smoke #643 passou 43/43 verificações, sem falhas. A consulta de runtime errors na janela observada não encontrou erros.
- Não foi realizado QA visual em navegador real. Permanecem bloqueados: navegação e layout em larguras reais, teclado/foco, reduced motion, contraste, console/network e WebGL/GLB com GPU. O formulário permanece dependente do backend/API de produção, ainda não publicado.


## 18. Test harness cleanup and final automated baseline — 18 Dec 2026

- PR #249 sincronizou a ativação assíncrona do visualizador Three.js com `act` e adicionou stub determinístico de `window.scrollTo` para jsdom. Alterações somente em arquivos de teste; runtime de produção não foi alterado.
- Antes da correção, a CI registrava avisos repetidos de React `act` e avisos de `scrollTo` não implementado no jsdom. Após a correção, CI #1770 e pós-merge #1771 registraram zero avisos dessas duas categorias.
- CI #1771 passou com 234 testes em 36 arquivos, lint, auditorias, build de produção e build de subpath.
- GitHub Pages #279 concluiu build e deploy. Vercel Production `dpl_2dV4A7DJRJ9m1CygRWbmnb7opkCo` está READY no SHA exato `4babbbb1a9e2739aff732959bd84c7bcc1bc2dab`.
- Production HTTP smoke #656 passou 43/43 verificações, sem falhas. Vercel não registrou runtime errors na janela consultada.
- O frontend tem cobertura automatizada e deploys confirmados, mas ainda não recebe aceite visual final: não há evidência de navegação em browser real, responsividade em dispositivos, teclado/foco, reduced motion, contraste, console/network ou WebGL/GLB com GPU.

## 19. Manual browser QA — first round — 18 Dec 2026

- **Environment:** Vercel desktop sandbox created after explicit user approval; Google Chrome 159.0.8154.112; Ubuntu 26.04.1 LTS; x86_64. Desktop host was 1280×800. Chrome responsive emulation covered 360, 390, 400, 768, 1024 and 1440 CSS-pixel widths.
- **Routes inspected:** `/`, `/work`, `/about`, `/lab`, `/contact`, `/privacy`, `/curriculo`, and `/work/code/estufa-inteligente`. Root, work, contact, privacy, curriculum and Estufa pages rendered. Direct route/refresh coverage is not yet exhaustive across every published detail route.
- **FE-02 — PASS:** desktop navigation and active route indication worked. At mobile width, the menu opened using Enter, closed using Escape, and retained a visible keyboard-focus outline.
- **FE-03 — PARTIAL:** on the Estufa detail route, `document.documentElement.clientWidth` equaled `scrollWidth` at 360, 390, 768, 1024 and 1440 px; 400 px was also checked on Work and Lab. Contact and project filters were visually inspected at mobile sizes. This does not yet constitute a complete route-by-route responsive audit.
- **FE-04 — PARTIAL:** keyboard activation/dismissal of the mobile menu and visible focus were verified. The complete tab order, every interactive control, all gallery controls and any viewer controls remain to be tested.
- **FE-06 — PARTIAL:** light and dark theme switching worked. No formal WCAG contrast measurement or full focus/disabled/error-state audit was performed.
- **FE-07 — BLOCKED:** the contact page explicitly states that the first-party API is not published and that no data will be sent. No real or dummy contact submission was made; success, timeout and duplicate-submission flows remain unavailable.
- **FE-08 — PARTIAL:** the Work page displayed 26 projects and the homepage “Ver todos os projetos” action opened `/work`. TCC copy explicitly identifies NSA as planned and says there is no functional implementation or integration. The Estufa gallery loaded the preliminary hardware logic diagram as its first slide and eight images in total. The CV opened a three-page browser print preview; the privacy notice opened correctly. TCC, Nexo Analytics and SFI still use text-label visual panels rather than repository screenshots; the corresponding repository trees were checked and contained no image assets. No synthetic project images were added.
- **FE-10 — PARTIAL:** the Contact document returned HTTP 200; required JavaScript/CSS/font requests returned 200/304; telemetry returned 202; no unexpected 4xx/5xx was observed in the inspected flows. The Estufa route showed no console errors. The Lab preview emitted WebGL context-creation errors in this sandbox and displayed its explicit fallback. Vercel runtime-error aggregation returned no clusters and the latest 30-minute error/fatal log query returned no entries.
- **3D-01 — PARTIAL:** the WebGL failure path and visible fallback were verified. This sandbox's Chrome/ANGLE/Mesa stack could not create a WebGL context (`EGL_BAD_MATCH`), so successful startup on a supported GPU/browser remains unverified.
- **3D-02–3D-07 — BLOCKED:** the ATEM Mini Pro detail still reports that its 3D model is pending; no final product GLB was validated. Camera behavior, viewer controls, GLB edge cases, lifecycle and performance metrics were not accepted.
- **Backend/operations unchanged:** the production API is still absent and `VITE_API_BASE_URL` remains unconfigured. No contact data was submitted; no database migration, Neon resume, cloud provisioning, secret change, paid upgrade or Admin exposure was performed.
- **Exit status:** this round improves the manual evidence but does **not** complete browser acceptance or authorize V1.0.0. Remaining work includes reduced-motion testing, full keyboard and contrast review, exhaustive route/link checks, API end-to-end tests, supported-GPU WebGL/GLB validation and all operational backend gates.


## 20. Manual browser QA — reduced motion and keyboard bypass — 18 Dec 2026

- **Environment:** resumed the approved Vercel desktop snapshot; Chrome 159 on Ubuntu 26.04.1 LTS; Production homepage `https://luca-toniolo.vercel.app/`.
- **Reduced motion emulation:** Chrome DevTools Rendering panel set the CSS media feature `prefers-reduced-motion` to `reduce`. `matchMedia('(prefers-reduced-motion: reduce)').matches` returned `true`.
- **Computed style evidence:** a homepage element with `.reveal` computed to `animationDuration: 0.01ms` and `animationIterationCount: 1`; document root computed `scrollBehavior: auto`. This verifies the reduced-motion CSS path on the homepage only; no conclusion is made about every page or scroll/pin behavior.
- **Keyboard skip link:** after a fresh page reload, the first Tab focused the visible “Pular para o conteúdo principal” skip link. Enter navigated to `/#main-content`, confirming the bypass target exists and is reachable.
- **FE-04 update:** PARTIAL. Skip link, visible focus and mobile menu keyboard behavior are verified; full keyboard-only traversal across all pages, galleries, forms and viewer controls remains pending.
- **FE-05 update:** PARTIAL. Reduced-motion media emulation and computed styles are verified on the homepage. Other route-specific animations, scroll interactions and any sticky/pinned content still require inspection.
- **No production code changed:** this round only gathered evidence. The browser's reduced-motion emulation is a test setting, not a change to the user's OS preference or the live site.
- **Release gate:** manual accessibility acceptance remains open; no WCAG conformance claim is made.


## 16. Atualização operacional verificada — 18/12/2026

- Main SHA: `b79f067d4a28f04938fa0a449b9650c75dba8c71`. GitHub Actions pós-merge CI run `50333466205` e Pages run `50333466309` concluíram com `success`.
- O usuário confirmou que o visualizador 3D funciona. A ausência do GLB definitivo impede a validação de animações e do comportamento do modelo final; isso não deve ser descrito como falha geral do WebGL.
- O backend FastAPI já contém `GET /health`, `GET /ready`, catálogo público de projetos/modelos e `POST /api/v1/contact`; o endpoint de contato persiste mensagens no PostgreSQL, exige consentimento de privacidade e aplica rate limit de 3 envios por hora. O frontend já implementa `submitContactMessage` e usa exclusivamente a API própria, sem Getform.
- Neon foi inspecionado em modo somente leitura: projeto `restless-pond-53230465`, branch `br-still-queen-b6c41rus` (`main`) com estado `ready`, PostgreSQL 16; database `portfolio`; roles `portfolio_owner`, `portfolio_admin`, `portfolio_public`; Alembic revision `0003_autoincrement_ids`. Foram encontradas as tabelas `alembic_version`, `contact_messages`, `model_assets` e `projects`.
- O schema do banco está atrás das migrations atuais (0004–0010). Nenhuma migration, DDL, alteração de role, provisionamento ou mudança de secret foi executada.
- Próxima sequência: validar backend em ambiente local/isolado; revisar permissões das roles e migrations; preparar backup e restore isolado; obter aprovação para qualquer custo de infraestrutura; depois publicar API e configurar `VITE_API_BASE_URL` no frontend.


## 20. Atualização operacional — 18/12/2026, após PRs #258–#265

- Main atual: `c76a49e01a1ae8338cb211ae39bb1ba4da5c81d8`.
- O cabeçalho foi alinhado à marca LV Digital Works; a primeira execução de CI após a mudança identificou uma assertion antiga em `Navbar.test.jsx`, que ainda procurava “Luca Toniolo”. A correção foi integrada pela PR #265 e a CI #1807 está queued neste momento. A execução deve ser conferida antes de liberar uma nova release.
- Vercel Production está READY no deployment `dpl_Ehsm1KH8YXAggkxpQypjrLXTMjUy`, SHA `8842175308ad7c172fb1d63025a4830cb9763a35`, com o alias oficial. O SHA de Production contém a marca e as correções de conteúdo; commits posteriores até o HEAD atual alteram somente documentação e teste.
- O frontend tem `VITE_API_BASE_URL` configurada no ambiente temporário. A API pública tem deployment de função, mas o runtime ainda precisa de redeploy, migrations 0004–0011 e validação de conexão. Não testar submissão real antes de corrigir.
- Neon principal permanece na revisão `0003_autoincrement_ids`; migrations 0004–0010 continuam pendentes e não foram executadas.
- Admin API/MFA têm implementação e testes em CI, mas não há dashboard frontend nem deployment privado. Não expor a Admin API na Vercel pública.
- A última verificação de CI do frontend antes da correção da marca falhou apenas na assertion antiga de nome acessível; lint e auditorias passaram. A correção #265 foi integrada, mas seu resultado ainda precisa ser observado.
- Nenhum provisionamento pago, migration, alteração de secrets ou mudança de billing foi feito nesta atualização.


## 21. Painel administrativo privado — implementação no repositório

- A interface estática está em `backend/admin-ui` e não integra o bundle público da Vercel.
- O Compose adiciona `admin-ui` em Nginx não-root, filesystem read-only, sem capabilities, com headers CSP/noindex e bind somente em `127.0.0.1:8082`.
- A interface usa senha + TOTP/código de recuperação, mantém o bearer token somente em memória e chama a Admin API por proxy same-origin na rede Docker privada.
- Inclui inbox com status/exclusão auditada, edição JSON do catálogo, cadastro/versionamento/upload/ativação de GLB, feed de auditoria e reconciliação read-only.
- Backend CI #50408013346 passou: testes da UI, Compose, smoke do container Nginx, build da imagem, auditoria de dependências e integração PostgreSQL 16 (migrations, grants, consistência, testes de API e downgrade/reapply).
- Ainda aguardam host privado, migrations autorizadas no Neon, provisionamento MFA e teste operacional com túnel SSH. A interface não está disponível para uso em produção.


## 10. Read-only production inspection — 19/12/2026

- Frontend Vercel production deployment `dpl_B7JTffFSovdC9sXViudTst9MoozU`, source SHA `f533bdb2fd9e5eb7fd2699871dc876d89881cc32`, state READY. The previous deployment containing PR #283 is also READY; the latest production alias points to the documentation-only merge commit above.
- Frontend Production environment metadata confirms `VITE_CONTACT_ENABLED=false`, `VITE_API_BASE_URL` configured to the temporary same-origin API, and exact HTTPS CORS origins. No contact submission was performed.
- Public API Vercel deployment is READY, but no runtime logs or runtime errors were observed in the last 30 minutes/24 hours; this is not evidence of a successful request. Direct endpoint checks were inaccessible to the available HTTP inspection tool. Runtime health/readiness and database connectivity remain unverified.
- Neon main remains at `0003_autoincrement_ids`. The manual snapshot `snap-odd-king-b6zjnrbq` is dated 30/11/2026; snapshot creation failed because the service snapshot limit was reached. No restore rehearsal or production migration was performed.
- The separate Vercel Admin API project has aliases, no SSO/password deployment protection, and lacks the required admin username/hash, JWT secret, Fernet key and recovery pepper. `APP_ENV=production` and `ADMIN_MFA_REQUIRED=true` should cause `AdminSettings` to reject startup. Do not provision credentials there; private-only deployment policy is documented in PR #285.
- The exact production frontend deployment is READY, but no browser/device acceptance or current HTTP smoke evidence has been recorded for that SHA. CI success does not replace those checks.


## 11. Follow-up verification — 19/12/2026

- Main SHA: `ac92c6fbf0e5a6be9766b81193c7fd7b970f53c0`. GitHub Actions CI run `50509047334` and GitHub Pages run `50509047271` completed successfully on this exact SHA. Vercel Production frontend deployment `dpl_7fD9iH7yEt9j9hzq1fwmjhvoC1Fb` is READY for this SHA; the Admin API deployment `dpl_49aXPtbwt9kR78X44THHcKMFFP6r` is also READY at build/deploy level only.
- Neon main branch `br-still-queen-b6c41rus` is currently `ready`; read-only SQL on 19/12/2026 confirms Alembic `0003_autoincrement_ids`, four public tables, and absence of `rate_limit_buckets`, `admin_sessions`, and `admin_mfa_credentials`.
- A branch named `pre-admin-migrations-backup` (`br-old-tree-b6nf98zp`) and a child branch named `restore-validation-2026-12-19` (`br-orange-thunder-b6qu4uvd`) exist. Read-only inspection of the child branch returns the same revision and four-table schema as main. This proves the branch is queryable and schema-consistent; it does **not** prove a snapshot restore, point-in-time recovery, or tested restore procedure. The only listed manual snapshot remains dated 30/11/2026.
- A 30-minute Vercel runtime-log query for the latest Admin API deployment returned no logs. This is absence of observed requests/log entries, not proof of a healthy runtime. Direct HTTP checks of the public frontend and Admin API health/readiness endpoints remain inaccessible to the available inspection channel.
- The Admin API deployment still has public Vercel aliases and lacks required admin secrets; do not use it or provision credentials there. The private-only deployment policy remains in force. No protection settings or aliases were changed.
- Migrations `0004–0011` remain unapplied. The migration helper splits SQL on semicolons and therefore is not safe for directly replaying migration scripts containing PostgreSQL `DO $$` blocks; no ad-hoc SQL translation or production DDL was attempted. No production migration, snapshot deletion, restore finalization, or paid infrastructure change was performed.
- The frontend form remains disabled (`VITE_CONTACT_ENABLED=false`). Do not enable it until public API health/readiness, CORS, PostgreSQL persistence, and rate limiting are verified end-to-end.
- Release status remains **NOT ACCEPTED**: deployment and CI are current, but production HTTP/browser acceptance, public API runtime, safe recovery rehearsal, private Admin hosting/MFA, and required operational checks are still open. The GLB/OCI/animation extras are not blockers for the essential public portfolio release; remove or clearly defer claims/features that imply unavailable operational capabilities.


## 12. Isolated restore rehearsal and PR deployment — 19/12/2026

- The Vercel preview deployment for PR #287, `dpl_B5KTkiauERod9HULqKr2NuEtJM4N`, completed successfully with state `READY`; GitHub CI run `50509441287` also completed with `success`. This is a documentation preview, not a production application release.
- Neon snapshot `snap-odd-king-b6zjnrbq` (`pre-cutover-0004-0009-2026-11-30`, created 30/11/2026) was restored into a new isolated branch `restore-rehearsal-2026-12-19` (`br-royal-bird-b6sxreen`) with `finalize=false`. The restore operation returned `restore_status=restored`; the restored branch is separate from main and was not finalized over production.
- Read-only SQL against the restored branch successfully connected to database `portfolio`, PostgreSQL 16.16, and confirmed Alembic revision `0003_autoincrement_ids` plus the four expected public tables: `alembic_version`, `contact_messages`, `model_assets`, and `projects`.
- This proves the 30/11 snapshot can be restored and queried in isolation. It does **not** prove freshness relative to 19/12 production data, recovery of writes after 30/11, or an acceptable RPO/RTO. The snapshot is stale for a current production cutover; do not use it as the sole production rollback point.
- Production main remains untouched: no DDL, migration, branch finalization, secret change, or snapshot deletion was performed. Migrations `0004–0011` remain pending.
- The public API HTTP health/readiness and contact-persistence tests remain BLOCKED because the available HTTP inspection channel cannot reach the Vercel routes. No form submission was made; `VITE_CONTACT_ENABLED=false` remains required until API runtime, CORS, PostgreSQL and rate limiting pass.
- Admin API remains BLOCKED: its Vercel aliases are public, private hosting is not established, and required credentials/MFA provisioning are absent. No admin secrets were added and no public exposure was enabled.
- Release status remains **NOT ACCEPTED**. The isolated restore rehearsal closes only the narrow question of whether the existing snapshot is restorable; it does not satisfy current backup freshness or the remaining backend/admin gates.


## 13. Schema rehearsal on the restored branch — 19/12/2026

- On the isolated restored branch `br-royal-bird-b6sxreen` only, the SQL DDL represented by migrations 0004 through 0011 was replayed in ordered, per-migration transactions. All statements completed without SQL errors.
- Post-rehearsal inspection confirmed 10 public tables and the expected additions: model metadata columns, model asset versions, admin sessions/audit, audit entity references, MFA credential/recovery tables, project catalogue fields, and PostgreSQL rate-limit buckets.
- This was a schema-equivalence rehearsal, not an Alembic-managed upgrade: the restored branch's `alembic_version` remains `0003_autoincrement_ids`. The official migration chain and Alembic revision bookkeeping still require execution and validation through the backend's Alembic runner. Do not mistake this isolated rehearsal for a production migration or mark main as upgraded.
- The restored branch remains isolated. No SQL was executed against main, no production data was changed, and no restore finalization occurred.
