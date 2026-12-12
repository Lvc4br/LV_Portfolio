# Relatório de estado — LV_Portfolio

**Data de referência:** 12 de dezembro de 2026  
**Repositório:** [Lvc4br/LV_Portfolio](https://github.com/Lvc4br/LV_Portfolio)  
**Branch padrão:** `main`  
**SHA da main consultada:** `9522aa7c44833677521d8f1d7e647f12617d9cdc`  
**Branch de desenvolvimento mais recente:** `feat/portfolio-stage-14-specialty-discovery`  
**Último SHA da etapa 14 consultado:** `3dc81f9071356d8382ceb2f3b767f6e431396c5a`

## 1. Resumo executivo

A direção de evolução é **3D × Code × Technical Art**: unir desenvolvimento de software e computação gráfica, demonstrando competências por meio de projetos, breakdowns e ferramentas interativas. A base principal é React 19, Vite 8, JavaScript, CSS, Three.js direto e Vitest.

**As PRs das etapas 0–14 permanecem abertas e não mescladas à `main`.** Assim, o conteúdo desenvolvido nessas branches ainda não deve ser tratado como parte da versão de produção. A `main` continua no SHA acima.

## 2. Estado da base e publicação

- Repositório público, branch padrão `main`.
- README identifica Vercel como endereço público oficial: [luca-toniolo.vercel.app](https://luca-toniolo.vercel.app).
- GitHub Pages aparece como fluxo legado/alternativo.
- A fundação FastAPI já existe na `main`, mas o README informa que ainda não foi implantada nem conectada ao frontend.
- Canonical/OG permanece sem alteração nesta linha de trabalho, aguardando confirmação do domínio oficial.
- Comparação consultada da branch da etapa 14 com `main`: 82 commits à frente, 0 atrás. Esse total inclui toda a cadeia de commits das etapas e não representa 82 funcionalidades isoladas prontas para produção.

## 3. Inventário funcional existente

O inventário de código e documentação das etapas anteriores registra:
- Página inicial, apresentação profissional e seções de sobre/experiência/contato;
- catálogo, filtros e páginas de detalhe de projetos;
- galerias e mídia 3D;
- visualizador GLB com motor Three.js próprio, carregamento sob demanda e melhorias de desempenho/acessibilidade propostas;
- Biblioteca de Assets 3D e ferramentas de inspeção;
- laboratório interativo e experiências de código;
- testes Vitest/Testing Library e pipeline GitHub Actions.

A implementação proposta nas PRs precisa ser revisada e integrada em ordem antes de ser considerada publicada. Não foi realizada revisão visual manual completa em navegador nesta atualização.

## 4. Cadeia de PRs das etapas 0–14

| Etapa | PR | Escopo | Base | Situação consultada |
|---|---:|---|---|---|
| 0 | #63 | Limpeza visual da base | `main` | Draft aberta |
| 1 | #64 | Entrada animada do Hero | `main` | Draft aberta |
| 2 | #65 | Lazy-load do visualizador GLB | `main` | Draft aberta |
| 3 | #66 | Narrativa Code-to-Reality | #65 | Draft aberta |
| 4 | #67 | Sobre, experiência e contato | #66 | Draft aberta |
| 5 | #68 | Descoberta/filtros de projetos | #67 | Draft aberta |
| 6 | #69 | Navegação dos estudos de caso | #68 | Draft aberta |
| 7 | #70 | Mídia 3D e resiliência do viewer | #69 | Draft aberta |
| 8 | #71 | Desempenho do viewer | #70 | Draft aberta |
| 9 | #72 | Acessibilidade por teclado do viewer | #71 | Draft aberta |
| 10 | #73 | Revisão de navegação/qualidade | #72 | Draft aberta; CI histórico aprovado |
| 11 | #76 | Roadmap Technical Art | #73 | Draft aberta; CI aprovado |
| 12 | #77 | Auditoria de evidências de projetos | #76 | Draft aberta; CI aprovado |
| 13 | #78 | Metadados de disciplinas/especialidades | #77 | Draft aberta; CI aprovado |
| 14 | #79 | Filtro e descoberta por especialidade | #78 | Draft aberta; CI em correção |

PRs abertas fora da cadeia principal observadas:
- #62 — enquadramento responsivo do GLB;
- #74 — formulários de Issues;
- #60, #56 e #57 — atualizações de dependências e GitHub Actions;
- #8 — PR antiga da fundação multipágina, precisa de triagem para decidir se ainda é necessária.
- Issue #75 — governança contínua do portfólio.

## 5. CI e validação

### Etapas 11, 12 e 13
As execuções registradas para os commits das PRs #76, #77 e #78 terminaram com **success**.

### Etapa 14
A PR #79 teve quatro execuções anteriores com falhas no job `build`, todas ligadas aos testes recém-adicionados em `Gallery3D.test.jsx`:
1. Consultas globais encontravam vários links de projetos repetidos em disciplinas e cards.
2. Consultas globais encontravam rótulos iguais tanto nos botões de filtro quanto nos cards.
3. Após limitar as consultas à região da galeria, os nomes acessíveis dos cards continuaram falhando porque o conteúdo do portfólio está localizado em português (ex.: “Cena planetária”, e não “Planetary Scene”).
4. Uma asserção da segunda etapa ainda mantinha o nome em inglês; ela também foi ajustada para o rótulo localizado.

Correções enviadas:
- limitar as consultas à região acessível “Projetos por especialidade”;
- localizar links e contagens dentro dessa região;
- usar nomes de projetos em português nas asserções.

O commit `3dc81f9071356d8382ceb2f3b767f6e431396c5a` passou no GitHub Actions: run [49028240117](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49028240117), job `build` concluído com **success**. Portanto, a validação automatizada da etapa 14 está aprovada nesse SHA. A PR permanece Draft e ainda requer revisão/validação visual antes de qualquer merge.

## 6. Auditoria de conteúdo Technical Art

A auditoria de evidências (PR #77) priorizou:
1. **Planetary Scene:** possui material de estudo e wireframe; candidato forte para breakdown técnico.
2. **Laser Interaction Study:** possui renders e vídeo; documentar somente processos verificáveis.
3. **ATEM Mini Pro:** renders de produto; precisa de evidência de wireframe, materiais e iluminação para sustentar alegações específicas.

Cuidados:
- **Playdate Console:** confirmar se o GLB existente pertence de fato ao projeto.
- **Colosseum:** manter como pesquisa/em andamento; pranchas de referência não são renders finais.
- **Constelação Floral:** manter como conceito até haver evidência de execução técnica.
- Não atribuir procedural, shader programming, automação, simulação ou outras técnicas sem evidência real.

## 7. Restrições técnicas mantidas

- React 19 + Vite + Three.js direto + Vitest.
- Não adicionar React Three Fiber, Drei ou Tailwind.
- Preservar `threeViewerEngine.js`.
- GSAP e `@gsap/react` são as bibliotecas de animação permitidas no escopo atual.
- Respeitar `prefers-reduced-motion`, acessibilidade e desempenho móvel.
- Não reescrever a aplicação nem incluir backend/banco nas etapas 11–14.
- Não alterar canonical/OG até decisão explícita sobre domínio.
- Não inventar métricas, depoimentos, habilidades ou métodos.
- Manter PRs por etapa, sem merge automático na `main`.

## 8. Pendências e riscos

1. A fila de PRs está extensa e empilhada; revisar e integrar em ordem de dependência.
2. Fazer revisão visual manual das etapas 14–17 e revisar a cadeia antes de qualquer merge.
3. Continuar ampliando breakdowns somente quando novas evidências de produção forem disponibilizadas.
4. Fazer revisão visual manual em desktop e celular.
5. Decidir o domínio oficial antes de canonical/OG.
6. Triar PRs antigas e atualizações de dependências separadamente.
7. Confirmar o alinhamento entre o que está na `main`, o que está em PR e o que está efetivamente publicado.

## 9. Próximas ações

1. Revisar visualmente as etapas 14–17 em desktop e celular.
2. Auditar a cadeia de PRs #63–#83 e confirmar dependências antes de qualquer merge.
3. Prosseguir com os próximos projetos somente com evidências de processo verificáveis.
4. Decidir o domínio oficial antes de canonical/OG.
5. Atualizar este relatório após mudanças relevantes de CI, merge, conteúdo ou publicação.


## 11. Atualização incremental — etapas 15 a 17 (12/12/2026)

Após a fotografia inicial deste relatório, foram criadas três PRs Draft encadeadas, todas sem merge:

| Etapa | Projeto | PR | CI |
|---|---|---:|---|
| 15 | Planetary Scene | [#81](https://github.com/Lvc4br/LV_Portfolio/pull/81) | **success** — run [49029045832](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49029045832) |
| 16 | Laser Interaction Study | [#82](https://github.com/Lvc4br/LV_Portfolio/pull/82) | **success** — run [49029239660](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49029239660) |
| 17 | ATEM Mini Pro | [#83](https://github.com/Lvc4br/LV_Portfolio/pull/83) | **success** — run [49029376335](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49029376335) |
| 18 | Material & Shader Lab (Three.js) | [#84](https://github.com/Lvc4br/LV_Portfolio/pull/84) | **success** — run [49030070727](https://github.com/Lvc4br/LV_Portfolio/actions/runs/49030070727) |

### Conteúdo implementado
- **Planetary Scene:** organiza seis renders, um estudo de material e um estudo de wireframe; explicita ausência de arquivos-fonte e de métricas de geometria/render.
- **Laser Interaction Study:** organiza quatro imagens e um vídeo; descreve o que está visível sem atribuir sistemas de partículas, volumetria, shaders ou simulação não comprovados.
- **ATEM Mini Pro:** organiza cinco vistas em três perspectivas externas, uma vista superior e uma vista traseira; não apresenta o resultado como CAD ou documentação de fabricação.

Cada PR adiciona navegação para a seção de leitura técnica, conteúdo de evidência e limites, além de testes automatizados. As PRs #81, #82, #83 e #84 passaram auditoria de dependências, lint, testes, build de produção e build para GitHub Pages.


- **Material & Shader Lab (etapa 18):** substitui a esfera CSS anterior por uma cena WebGL com `THREE.MeshPhysicalMaterial` real. Quatro controles alteram rugosidade, metalness, clearcoat e intensidade emissiva; a prévia renderiza novamente em alterações e resize, sem loop contínuo. Inclui fallback acessível quando WebGL não está disponível e testes para criação/atualização do material.

**Limitação comum:** os repositórios atuais não oferecem arquivos-fonte de produção suficientes para afirmar detalhes de malha, nós, UVs, modificadores, parâmetros de render ou métricas. As páginas evitam inventar esses dados.

**Estado de publicação:** nenhuma dessas mudanças está na `main`; PRs Draft não equivalem a funcionalidades publicadas. Revisão visual manual ainda pendente.

## 10. Links

- [Repositório](https://github.com/Lvc4br/LV_Portfolio)
- [Pull requests](https://github.com/Lvc4br/LV_Portfolio/pulls)
- [GitHub Actions](https://github.com/Lvc4br/LV_Portfolio/actions)
- [PR #76 — Roadmap](https://github.com/Lvc4br/LV_Portfolio/pull/76)
- [PR #77 — Auditoria de evidências](https://github.com/Lvc4br/LV_Portfolio/pull/77)
- [PR #78 — Metadados técnicos](https://github.com/Lvc4br/LV_Portfolio/pull/78)
- [PR #79 — Descoberta por especialidade](https://github.com/Lvc4br/LV_Portfolio/pull/79)
- [Issue #75 — Governança](https://github.com/Lvc4br/LV_Portfolio/issues/75)

---

*Este documento é uma fotografia do estado consultado em 12/12/2026. Atualizar estados e SHAs quando houver novos resultados. Uma branch ou PR aberta não equivale a funcionalidade concluída ou publicada.*
