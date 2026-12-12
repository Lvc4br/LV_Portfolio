# Relatório de estado — LV_Portfolio

**Data:** 12 de dezembro de 2026  
**Repositório:** [Lvc4br/LV_Portfolio](https://github.com/Lvc4br/LV_Portfolio)  
**Branch principal:** `main`  
**SHA consultado após etapa 20:** `5a9405a44d39b3a8e3cbcefe4533feaa0084012d`  
**Produção oficial declarada:** [luca-toniolo.vercel.app](https://luca-toniolo.vercel.app)

## 1. Resumo executivo

A direção do portfólio é **3D × Code × Technical Art**, mantendo desenvolvimento de software e computação gráfica como eixos complementares. A base segue React 19, Vite, JavaScript, CSS, Three.js direto e Vitest.

As etapas 0–20 foram integradas à `main`:
- Etapa 0 — PR #63, merge commit `d317e8a0b4d2de87b9e01246fd7ddf360d2b1281`.
- Etapa 1 — PR #64, merge commit `fcb7bf66bc061c0f2e68cea1d1486dc6eb2a6583`.
- Etapas 2–18 — consolidadas na PR #84, merge commit `49455b97c72154dd1cd7b3a1e55a42090fef64d1`.

A PR #84 incorporou a cadeia de desenvolvimento acumulada, incluindo lazy-load do GLB, narrativa Code-to-Reality, melhorias de conteúdo e filtros, navegação de estudos de caso, robustez/desempenho/acessibilidade do viewer, roadmap Technical Art, auditoria de evidências, especialidades, breakdowns Planetary Scene/Laser Interaction Study/ATEM Mini Pro e o Material & Shader Lab Three.js.\n\n- Etapa 19 — PR #87: Procedural Geometry Lab com `THREE.BufferGeometry`, controles parametrizados, limites seguros, render sob demanda e fallback WebGL acessível.\n- Etapa 20 — PR #88: Asset Inspector com hierarquia da cena, informações de malhas, propriedades PBR e identificação de texturas/dimensões disponíveis.

## 2. Estado técnico publicado na main

- **Hero:** entrada animada com GSAP, com tratamento de movimento reduzido.
- **Viewer 3D:** carregamento GLB sob demanda, integração do cubo de catálogo, melhorias de desempenho e acessibilidade por teclado.
- **Code-to-Reality:** seção narrativa conectando código e resultado visual.
- **Projetos:** filtros combinados, especialidades e navegação contextual nos estudos de caso.
- **Galerias e estudos de caso:** evidências visuais classificadas; breakdowns adicionados para Planetary Scene, Laser Interaction Study e ATEM Mini Pro, limitados ao que os arquivos demonstram.
- **Material & Shader Lab:** cena Three.js real com `THREE.MeshPhysicalMaterial`, controles para roughness, metalness, clearcoat e emissive intensity, render sob demanda e fallback acessível quando WebGL não está disponível.\n- **Procedural Geometry Lab:** malha toroidal deformada gerada via `THREE.BufferGeometry`; parâmetros com limites e testes de geometria.\n- **Asset Inspector:** hierarquia (limitada a 100 nós), malhas, vértices/triângulos, materiais PBR e texturas detectadas nos slots padrão.
- **Testes:** testes unitários/componentes para comportamentos novos, viewer, filtros, conteúdo, Material Lab, geometria procedural e inspeção de cena.

## 3. CI e deployment

Execuções de CI concluídas com sucesso:\n- PR #84: [run 49035490257](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49035490257).\n- Etapa 19 / PR #87: [run 49041339233](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49041339233) — auditorias, lint, 167 testes e os dois builds aprovados.\n- Etapa 20 / PR #88: [run 49041618957](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49041618957) — auditorias, lint, testes e os dois builds aprovados.\n\nOs checks do Vercel nos commits das PRs foram **success** e referem-se a Previews. O merge da etapa 19 também gerou check de deploy GitHub Pages bem-sucedido. Isso não confirma, por si só, que a Production do domínio Vercel oficial está servindo o SHA mais recente.

**Não foi confirmado neste relatório que a Production do Vercel já publicou o novo SHA da main.** O check de Preview não deve ser confundido com deployment de produção. Ainda é necessário verificar o deployment Production e executar smoke tests nas rotas reais.

Não foi realizada inspeção visual manual completa em navegador/dispositivos nesta atualização. CI verde não substitui QA visual.

## 4. Backend e integração full-stack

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
7. Integrar projetos, detalhes, modelos GLB e contato à API com cache, validação de schema, estados de erro/loading e fallback local.
8. Criar painel administrativo privado, com MFA, CRUD, inbox e auditoria; nenhuma credencial administrativa no frontend público.
9. Implementar Performance Lab com dados medidos (FPS, draw calls, tamanho e tempos), nunca métricas inventadas.
10. Revisar PT/EN, CV, SEO, canonical/OG após decisão explícita do domínio, acessibilidade e performance.

## 6. PRs e governança

- PR #84 foi mesclada e consolida as etapas 2–18.\n- PR #87 (etapa 19) e PR #88 (etapa 20) foram mescladas após CI verde.\n- PR #86 atualizou o relatório anterior; esta PR documental registra o estado após a etapa 20.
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
- [PR #84 — integração das etapas 2–18](https://github.com/Lvc4br/LV_Portfolio/pull/84)\n- [PR #87 — Procedural Geometry Lab](https://github.com/Lvc4br/LV_Portfolio/pull/87)\n- [PR #88 — Asset Inspector](https://github.com/Lvc4br/LV_Portfolio/pull/88)
- [Issue #85 — Roadmap V1.0.0](https://github.com/Lvc4br/LV_Portfolio/issues/85)
- [Pull requests](https://github.com/Lvc4br/LV_Portfolio/pulls)
- [GitHub Actions](https://github.com/Lvc4br/LV_Portfolio/actions)

---
*Fotografia do estado do repositório em 12/12/2026, após a etapa 20. Atualizar após QA, confirmação do deployment Production e próximas integrações.*
