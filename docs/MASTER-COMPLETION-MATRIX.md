# LV Digital Works — matriz mestre de conclusão

**Status:** documento de controle do programa; não representa funcionalidades implementadas.  
**Data de atualização:** 15/12/2026  
**Repositório:** `Lvc4br/LV_Portfolio`  
**Branch de trabalho:** `docs/master-completion-matrix`

## 1. Objetivo e regra de uso

Este documento é a fonte única de acompanhamento da conclusão do LV Digital Works. Ele conecta decisões já aprovadas, entregáveis, evidências, dependências, critérios de aceite e PRs. Não substitui os documentos técnicos especializados: aponta para eles e registra seu estado consolidado.

Estados permitidos:

- **APPROVED** — decisão de produto/design aprovada; não significa implementada.
- **DONE-DOC** — especificação/documentação concluída.
- **IN-PROGRESS** — implementação ou validação em andamento.
- **BLOCKED** — depende de acesso, material, decisão ou recurso externo.
- **NOT-STARTED** — ainda não executado.
- **VERIFIED** — critério validado com evidência no commit/ambiente indicado.
- **PARTIAL** — existe implementação/documentação parcial, mas o critério completo ainda não foi atendido.
- **DEFERRED** — conscientemente fora do escopo inicial.

Uma CI verde valida apenas as verificações automatizadas executadas. Não substitui inspeção visual, teste real de navegador/GPU, validação de conteúdo ou confirmação de produção.

## 2. Decisões aprovadas — não reabrir sem evidência

| ID | Decisão | Estado | Fonte |
|---|---|---|---|
| D-01 | Posicionamento individual: criação digital, 3D, Technical Art e desenvolvimento de software | APPROVED | M1 editorial design system |
| D-02 | Direção híbrida: Digital Atelier + Technology Lab + Digital Exhibition | APPROVED | M1 editorial design system |
| D-03 | Grafite e branco lunar; acentos permanecem em estudo | APPROVED | M1 editorial design system |
| D-04 | Manrope para sistema tipográfico; IBM Plex Mono para metadados | APPROVED | M1 editorial design system, revisão 15/12 |
| D-05 | Arquitetura: Home, Work/Explore, detalhe de projeto, About e Contact; preservar rotas úteis | APPROVED | M1 + auditoria M0 |
| D-06 | Templates diferenciados para artwork/3D, software, Technical Art, estudo e case acadêmico | APPROVED | M2 content contract |
| D-07 | Não representar referências, conceitos ou protótipos como resultados finais | APPROVED | M2 media evidence contract |
| D-08 | Sem migração em massa: validar primeiro projetos-piloto e manter compatibilidade progressiva | APPROVED | M2 content contract |
| D-09 | Movimento seletivo, reduced motion, sem scroll hijacking; Three.js sob demanda e fallback | APPROVED | M1 + release QA checklist |

## 3. Matriz de entregas por marco

| ID | Entrega | Estado atual | Evidência / critério para concluir |
|---|---|---|---|
| M0.1 | Inventário de stack, rotas, catálogo, assets e CI | DONE-DOC | `docs/audit/M0-repository-audit.md` / PR #195 |
| M0.2 | QA local, visual, WebGL e inspeção de produção no HEAD atual | NOT-STARTED | Registrar commit, navegador, viewport, logs e evidência; não inferir por inspeção de código |
| M1.1 | Posicionamento, narrativa e arquitetura de informação | DONE-DOC | `docs/design/M1-editorial-design-system.md` / PR #196 |
| M1.2 | Sistema visual final e componentes de marca | IN-PROGRESS | Consolidar monograma, assinatura gráfica, tokens e aplicações em desktop/mobile; aprovação visual |
| M1.3 | Rubrica de qualidade visual em padrão de estúdio | DONE-DOC | PR #196: avaliação 0–3 em sete dimensões, critérios de aceite e seis passagens obrigatórias de revisão; CI aprovada no HEAD `720844e` (run `49579933291`); QA visual ainda pendente |
| M2.1 | Inventário dos 27 registros e contrato editorial | DONE-DOC | `docs/content/M2-project-content-contract.md` / PR #197; inclui gate editorial de estúdio, IDs estáveis de mídia e shape de capa. Atualização no HEAD `887184a` validada pela CI `49583777920` |
| M2.2 | Schema e validação automatizada do novo contrato | IN-PROGRESS | PR #198: envelope, lifecycle, capa, galeria, seções, ferramentas/code samples, links HTTPS/root-relative e mídia de vídeo/GLB têm validação e testes; HEAD `6bc9a52` adiciona validação segura para caminhos da galeria e overview não nulo; CI `49587313688` em execução. HEAD anterior `35b84f8` passou CI `49585581014`. SEO, arquitetura, módulos, testes de produto e evidência editorial permanecem fora do schema |
| M2.3 | Auditoria documental dos quatro projetos-piloto | DONE-DOC | `docs/content/M2-pilot-evidence-audit.md` / PR #201; revisão read-only refinada no commit `eec3034` e CI `49583754728` aprovada. Separa README da `main`, blueprint central e PRs draft do Portal CPS; confirmações de autoria e inspeção das mídias continuam pendentes |
| M2.4 | Especificação dos shapes de conteúdo remanescentes | VERIFIED | PR #197 / `docs/content/M2-project-content-contract.md`; seção 7.1 define seções narrativas, ferramentas/code samples, links, vídeo/modelo e mapeamento do legado com base em `projects.js`; CI `49584747867` aprovada no HEAD `dae94ef` |
| M2.5 | Migração piloto sem quebrar catálogo legado | BLOCKED | Depende de confirmação de autoria/mídia, resolução da divergência documental do Portal CPS, CI do schema expandido e revisão editorial; nenhum piloto liberado para migração ainda |
| M3.1 | Home desktop de alta fidelidade | IN-PROGRESS | Figma file `PU4aJ0ty9yCfRo6Y1jdTV1`, frame desktop 1440; ainda requer revisão dos assets reais e aprovação pela rubrica de estúdio |
| M3.2 | Home tablet e mobile | BLOCKED | Figma Starter limitou chamadas MCP; criar e validar layouts reais, não apenas comprimir desktop |
| M3.3 | Work/Explore: catálogo, filtros, ordenação e estados vazios | NOT-STARTED | Protótipo responsivo e estados de interação aprovados |
| M3.4 | Templates de detalhe: 3D/artwork, software, Technical Art, case acadêmico e experimento | NOT-STARTED | Protótipos distintos, com conteúdo real dos pilotos e estados de mídia |
| M3.5 | About, Contact, currículo e navegação global | NOT-STARTED | Protótipos desktop/mobile, hierarquia, CTA e links revisados |
| M3.6 | Biblioteca de componentes e especificações de interação | NOT-STARTED | Componentes, variantes, estados, tokens, acessibilidade e comportamento documentados |
| M4.1 | Arquitetura de dados, rotas e compatibilidade | NOT-STARTED | Plano técnico aprovado; rotas antigas úteis continuam funcionando ou redirecionadas |
| M4.2 | Fundação visual React/CSS e componentes base | NOT-STARTED | Implementação aprovada no design, sem acumular overrides; testes e story/route coverage |
| M4.3 | SEO, metadados, sitemap, Open Graph e schema público | PARTIAL | Checklist V1 existente; validar metadados específicos por rota no build/produção |
| M4.4 | Estratégia de mídia, lazy loading, Three.js e fallbacks | PARTIAL | Há base existente; confirmar assets reais, carregamento sob demanda, falha WebGL e mobile |
| M5.1 | Home nova implementada | NOT-STARTED | Paridade aprovada com Figma, responsividade, acessibilidade e teste real |
| M5.2 | Catálogo e filtros implementados | NOT-STARTED | Filtros funcionais, URLs/estado coerentes, sem categorias vazias ou conteúdo inventado |
| M6.1 | Páginas de projeto implementadas | NOT-STARTED | Templates por tipo, conteúdo verificado, galerias e links corretos |
| M6.2 | Case do TCC NSA 2.0 + Portal CPS | NOT-STARTED | Separar contexto, proposta, escopo, módulos, autoria, estágio e validação pendente |
| M7.1 | About, Contact e currículo integrados | NOT-STARTED | Dados profissionais consistentes, contato testado, sem claims não comprovados |
| M8.1 | CI, lint, testes, build e subpath | IN-PROGRESS | PR #199 passou CI no SHA `01d0a5a`; PR #198 passou CI no HEAD `b9a8945` (run `49582275085`); ainda falta validar main após integração autorizada e smoke real de produção |
| M8.2 | QA visual/funcional desktop, tablet e mobile | NOT-STARTED | Checklist com viewport, navegador, evidência e resultado por fluxo |
| M8.3 | Acessibilidade, reduced motion e teclado | PARTIAL | Há testes e base anteriores; auditoria de navegador/tecnologia assistiva ainda precisa de evidência |
| M8.4 | Performance, Lighthouse e estabilidade visual | NOT-STARTED | Medições reproduzíveis em Home e páginas representativas; definir limites de aceite |
| M8.5 | SEO, links, segurança e privacidade final | PARTIAL | Reaproveitar checklist existente; revisar formulário/API e serviços realmente ativos |
| M8.6 | Documentação, release e publicação | NOT-STARTED | Release checklist preenchido, aprovação explícita, deploy e smoke test pós-publicação |

## 4. Projetos-piloto de conteúdo

Os pilotos representam tipos diferentes de conteúdo e devem ser concluídos antes de ampliar a migração.

| Projeto | Tipo principal | O que verificar | Não afirmar sem evidência |
|---|---|---|---|
| Planetary Scene | 3D / Artwork | Separar renders, material study e wireframe; identificar a finalidade de cada mídia; confirmar arquivos-fonte | Shaders procedurais, Geometry Nodes, simulação ou métricas não documentadas |
| Engineering Platform | Software / Engineering | Estado real do repositório, módulos implementados, testes, arquitetura, limitações e demonstração executável | Produto pronto para produção, integração ou validação não comprovada |
| NSA 2.0 + Portal CPS | Academic Case Study | Contexto, proposta, escopo, módulos, papel individual/equipe, protótipos, aprovações e validação | Aprovação institucional, entrega final ou adoção sem confirmação |
| Laser Interaction Study | 3D / Motion Study; Technical Art condicionado | Quatro renders e um vídeo são referenciados; confirmar fonte e contribuição técnica específica | Simulação física, VFX procedural ou pipeline não comprovado |

Para cada projeto, produzir um registro com: resumo verificado, tipo, status, maturidade, papel/autoria, ferramentas confirmadas, limitações, links, lista de mídia com `kind`, `role`, `source` e alt text. Ausência de evidência deve permanecer explícita, nunca preenchida por inferência.

## 5. Pull requests e dependências atuais

| PR | Escopo | Situação registrada | Próximo passo |
|---|---|---|---|
| [#195](https://github.com/Lvc4br/LV_Portfolio/pull/195) | Auditoria M0 | Draft, aberta | Revisar documentação e atualizar após QA local |
| [#196](https://github.com/Lvc4br/LV_Portfolio/pull/196) | Especificação M1 | Draft, aberta; rubrica de qualidade de estúdio adicionada; CI do HEAD `720844e` pendente após correção de assertions herdadas | Confirmar CI e revisar diff/base/mergeability |
| [#197](https://github.com/Lvc4br/LV_Portfolio/pull/197) | Contrato de conteúdo M2 | Draft, aberta; HEAD `dae94ef`; shapes de conteúdo expandidos na seção 7.1; aguardar CI desta revisão | Revisar contrato com schema/pilotos; nenhuma migração autorizada ainda |
| [#198](https://github.com/Lvc4br/LV_Portfolio/pull/198) | Schema M2 | Draft, aberta; HEAD `40302fc`; HEAD anterior `35b84f8` passou CI `49585581014`; nova execução `49587313688` ainda em andamento | Revisar cobertura e integração; não migrar o catálogo até validação factual e visual |
| [#199](https://github.com/Lvc4br/LV_Portfolio/pull/199) | Correção de testes da Jornada | Draft, aberta; CI aprovada no SHA `01d0a5a` | Integrar após revisão; a correção também foi replicada nas PRs #200 e #201 para que suas CIs executem a suíte completa |
| [#200](https://github.com/Lvc4br/LV_Portfolio/pull/200) | Matriz mestre | Draft, aberta; HEAD `806373d`; CI `49583858840` aprovada em dependências, lint, testes, build e subpath | Revisar sincronização final após as atualizações de #197 e #201 |
| [#201](https://github.com/Lvc4br/LV_Portfolio/pull/201) | Auditoria dos pilotos M2 | Draft, aberta; CI `49576531158` passou no HEAD `fb6654c` | Revisar conteúdo com os arquivos-fonte e confirmações do autor |

PRs #193 e #194 são anteriores, empilhadas e não devem ser integradas automaticamente: reavaliar seu conteúdo contra a direção LV Digital Works e contra a base atual antes de qualquer merge.

**Política:** nenhuma PR deve ser considerada integrada até confirmar merge commit na branch base. Nenhum deploy de produção deve ser inferido de preview ou CI.

## 6. Critérios globais de conclusão

O LV Digital Works V1.0.0 só pode ser considerado pronto quando todos os critérios abaixo tiverem evidência:

1. **Clareza:** visitante entende em poucos segundos quem é o autor, o que cria e quais áreas domina.
2. **Credibilidade:** todo projeto distingue autoria, colaboração, referência, conceito, protótipo e resultado.
3. **Curadoria:** Home apresenta seleção intencional; catálogo oferece visão completa sem competir com os destaques.
4. **Profundidade:** projetos principais têm processo, decisões e evidências adequadas ao seu tipo.
5. **Consistência:** identidade, tipografia, navegação e componentes permanecem coerentes em todas as páginas.
6. **Responsividade:** fluxos completos funcionam em 360, 390, 768, 1024 e 1440 px, sem overflow ou controles inacessíveis.
7. **Acessibilidade:** teclado, foco, contraste, labels, alt text, reduced motion e leitores de tela são avaliados.
8. **Desempenho:** mídia otimizada, carregamento sob demanda, sem layout shift evitável; métricas registradas.
9. **Integridade técnica:** lint, testes, build, rotas diretas, subpath e smoke test passam no commit candidato.
10. **Operação:** formulário/contato, privacidade, links, SEO, deploy e rollback têm comportamento conhecido.
11. **Manutenção:** conteúdo e projetos podem ser atualizados sem reescrever a interface.
12. **Release:** documentação e evidências correspondem ao código realmente publicado.

## 7. Fora do escopo do V1.0.0

Não bloquear a primeira versão com:
- Backend/CMS próprio, se o catálogo estático atender à manutenção inicial.
- Analytics avançado antes de decidir ferramenta, consentimento e privacidade.
- Novos experimentos 3D que não reforcem a curadoria inicial.
- Categorias vazias ou projetos fictícios para preencher layout.
- Animações decorativas sem função.
- Migração de hospedagem/infraestrutura sem necessidade demonstrada.

Esses itens podem virar evolução posterior após o V1.0.0.

## 8. Próximas ações ordenadas

1. Confirmar CI e revisar PR #198 e #199; manter ambas sem merge até revisão completa.
2. Consolidar o schema M2 com o contrato documental e corrigir divergências.
3. Auditar evidências reais dos quatro projetos-piloto.
4. Completar os protótipos M3 (Home responsiva, catálogo, templates, About e Contact).
5. Aprovar design e conteúdo antes de implementar a nova interface.
6. Executar M4–M7 em PRs pequenas, cada uma ligada aos IDs desta matriz.
7. Usar os critérios M8 como gate obrigatório de lançamento.

## 9. Histórico de atualização

| Data | Alteração |
|---|---|
| 15/12/2026 | Primeira matriz mestre; consolida M0–M8, decisões aprovadas, PRs existentes, pilotos e gates de V1.0.0. |
| 15/12/2026 | CI `49583016326` aprovada para a matriz no HEAD `ee984c0`. Nova leitura do Portal CPS confirmou três estados distintos: README da `main` (Next.js previsto, sem manifestos nos caminhos consultados), blueprint central (React/Vite + FastAPI) e PRs draft que descrevem implementação React/Vite + FastAPI sem merge confirmado. PR #201 recebeu atualização documental `eec3034`; PR #197 recebeu atualização de status `887184a`; CI para esses dois novos commits ainda não identificada. Nenhuma PR foi integrada. |
