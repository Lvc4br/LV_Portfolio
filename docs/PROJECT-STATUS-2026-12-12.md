# Relatório de estado — LV_Portfolio

**Data de referência:** 12 de dezembro de 2026  
**Repositório:** [Lvc4br/LV_Portfolio](https://github.com/Lvc4br/LV_Portfolio)  
**Branch de referência da evolução:** `feat/portfolio-stage-14-specialty-discovery`  
**Commit mais recente no início desta atualização:** `c2f67460bb9166a21652fac2a39c9864b36b1430`

## 1. Resumo executivo

O projeto mantém uma aplicação de portfólio pessoal construída com React 19, Vite 8, JavaScript, CSS e Three.js direto. A direção editorial e técnica definida nesta rodada é **3D × Code × Technical Art**: apresentar desenvolvimento de software e computação gráfica de forma integrada, com evidências concretas dos processos e sem atribuir competências que os trabalhos ainda não demonstram.

A evolução recente está organizada em etapas independentes e PRs Draft. **Nenhuma das PRs de evolução listadas nas etapas 0–14 foi mesclada à `main` até a consulta deste relatório.** A `main` permanece no commit `9522aa7c44833677521d8f1d7e647f12617d9cdc`. Portanto, as alterações nas PRs são trabalho proposto/em revisão, não devem ser descritas como já publicadas no site de produção.

## 2. Estado do repositório e publicação

- Visibilidade: repositório público.
- Branch padrão: `main`.
- Commit da `main` consultado: `9522aa7c44833677521d8f1d7e647f12617d9cdc`.
- O README identifica o Vercel como endereço público oficial: [luca-toniolo.vercel.app](https://luca-toniolo.vercel.app).
- GitHub Pages é descrito no README como fluxo legado/alternativo.
- A fundação FastAPI existe na `main`, mas o próprio README registra que ainda não foi implantada nem conectada ao frontend.
- O domínio canônico/OG permanece sem alteração nesta linha de trabalho, aguardando decisão explícita sobre o endereço oficial.
- A consulta comparativa da branch de evolução em relação à `main` indicou 82 commits à frente e nenhum commit atrás; esse total inclui a cadeia histórica de desenvolvimento e não equivale a 82 funcionalidades prontas para produção.

## 3. Funcionalidades e estrutura existentes

O inventário registrado nas etapas anteriores indica que a base já contempla:
- Página inicial e apresentação profissional;
- catálogo de projetos e filtros;
- páginas de detalhe/estudos de caso e galerias;
- visualizador 3D com GLB, carregamento sob demanda e motor Three.js próprio;
- Biblioteca de Assets 3D e ferramentas de inspeção;
- páginas de experiência, habilidades, currículo e contato;
- laboratório interativo e experiências de código;
- testes automatizados com Vitest/Testing Library e verificações de qualidade via GitHub Actions.

A implementação concreta e o grau de publicação devem sempre ser conferidos na branch/PR correspondente. Este relatório não declara revisão visual manual em navegador nem teste manual de todos os fluxos.

## 4. Cadeia de evolução em PRs

As PRs abaixo estavam abertas e em Draft no momento da consulta:

| Etapa | PR | Entrega | Base da PR | Estado conhecido |
|---|---:|---|---|---|
| 0 | #63 | Limpeza da base visual | `main` | Draft aberta; CI histórico não reavaliado neste relatório |
| 1 | #64 | Entrada animada do Hero | `main` | Draft aberta; CI histórico não reavaliado neste relatório |
| 2 | #65 | Carregamento sob demanda do visualizador GLB | `main` | Draft aberta; CI histórico não reavaliado neste relatório |
| 3 | #66 | Narrativa Code-to-Reality | PR #65 | Draft aberta; CI histórico não reavaliado neste relatório |
| 4 | #67 | Sobre, experiência e contato | PR #66 | Draft aberta; CI histórico não reavaliado neste relatório |
| 5 | #68 | Descoberta e filtros de projetos | PR #67 | Draft aberta; CI histórico não reavaliado neste relatório |
| 6 | #69 | Navegação de estudos de caso | PR #68 | Draft aberta; CI histórico não reavaliado neste relatório |
| 7 | #70 | Qualidade de mídia 3D e resiliência do visualizador | PR #69 | Draft aberta; CI histórico não reavaliado neste relatório |
| 8 | #71 | Desempenho do visualizador e mídia fora de tela | PR #70 | Draft aberta; CI histórico não reavaliado neste relatório |
| 9 | #72 | Acessibilidade por teclado do visualizador 3D | PR #71 | Draft aberta; CI histórico não reavaliado neste relatório |
| 10 | #73 | Revisão de qualidade da navegação | PR #72 | Draft aberta; CI concluído com sucesso no SHA registrado pela PR |
| 11 | #76 | Roadmap Technical Art | PR #73 | Draft aberta; CI concluído com sucesso |
| 12 | #77 | Auditoria de evidências dos estudos de caso | PR #76 | Draft aberta; CI concluído com sucesso |
| 13 | #78 | Metadados de disciplinas e especialidades | PR #77 | Draft aberta; CI concluído com sucesso |
| 14 | #79 | Descoberta e filtro de especialidades na galeria 3D | PR #78 | Draft aberta; primeiras execuções de CI falharam; correção de testes enviada e nova execução pendente |

Outras PRs abertas observadas, fora da cadeia de evolução das etapas 0–14:
- #62 — ajuste de enquadramento do GLB em telas verticais;
- #74 — formulários de Issues;
- #60, #56 e #57 — atualizações de dependências/Actions;
- #8 — PR antiga de fundação multipágina, precisa de triagem para decidir se ainda tem valor ou deve ser encerrada.

A issue #75 trata de governança contínua do portfólio. Ela continua aberta e pode ser usada como referência de acompanhamento, sem substituir este relatório de estado.

## 5. Validação automatizada

### Etapas 11–13
As execuções do GitHub Actions consultadas para os SHAs registrados nas PRs #76, #77 e #78 terminaram com **success**.

### Etapa 14 — pendência identificada e correção enviada
As duas primeiras execuções da PR #79 falharam no job `build`, durante Vitest. O resumo da primeira execução mostrou 25 arquivos de teste aprovados e 1 arquivo com falha; 155 testes passaram e 2 falharam. Os erros eram consultas Testing Library ambíguas porque a página contém links e rótulos repetidos em mais de uma seção.

Correção enviada no commit `c2f67460bb9166a21652fac2a39c9864b36b1430`:
- escopo das consultas para a região intitulada “Projetos por especialidade”;
- consultas aos links e à contagem limitadas à galeria filtrável;
- preservadas as verificações dos rótulos nos cards.

Uma nova execução do CI foi iniciada para esse commit e estava **queued** na última consulta. Logo, o resultado da correção permanece pendente; não registrar a etapa 14 como aprovada até a execução terminar.

## 6. Auditoria de conteúdo e posicionamento

A auditoria de evidências da etapa 12 indicou como candidatos prioritários para estudos de caso aprofundados:
1. **Planetary Scene** — evidências de materiais e wireframe disponíveis; bom candidato para breakdown visual/técnico.
2. **Laser Interaction Study** — imagens e vídeo; documentar somente processos que possam ser confirmados.
3. **ATEM Mini Pro** — renders de produto; complementar com evidências de wireframe, materiais e iluminação antes de alegar esses processos.

Pontos que precisam permanecer explícitos:
- **Playdate Console:** confirmar se o GLB existente corresponde ao projeto antes de vincular o asset ao estudo.
- **Colosseum:** manter como pesquisa/em andamento; pranchas de referência não devem ser apresentadas como renders finais.
- **Constelação Floral:** manter como conceito enquanto não houver evidência de execução técnica.
- Não atribuir procedural, shader programming, automação, simulação ou outras competências apenas pelo nome ou aparência de um projeto.

## 7. Restrições técnicas e decisões preservadas

- React 19 + Vite + Three.js direto + Vitest.
- Não introduzir React Three Fiber, Drei ou Tailwind.
- Preservar `threeViewerEngine.js`.
- GSAP e `@gsap/react` são as bibliotecas de animação permitidas no escopo atual.
- Respeitar `prefers-reduced-motion`, acessibilidade e desempenho móvel.
- Não reescrever a aplicação nem criar backend adicional para esta rodada.
- O backend e o banco não fazem parte das etapas 11–14.
- Não alterar canonical/OG até a confirmação do domínio.
- Não criar métricas, depoimentos, habilidades ou métodos de trabalho sem evidências.
- Manter PRs separadas e sem merge automático na `main`.

## 8. Riscos e bloqueios atuais

1. **Fila de PRs:** a cadeia de evolução contém muitas PRs Draft empilhadas; a revisão/merge precisa respeitar a ordem de dependência.
2. **Etapa 14:** depende de confirmação do CI após correção dos seletores de teste.
3. **Conteúdo:** os três estudos de caso prioritários ainda precisam de material de processo e confirmação do autor.
4. **Revisão visual:** ainda é necessária uma verificação manual em navegador, desktop e celular para as mudanças visuais.
5. **Publicação:** como as PRs de evolução não foram mescladas, não presumir que o site de produção já contenha essas alterações.
6. **PRs antigas:** #8, #62 e PRs de dependências precisam de triagem independente.

## 9. Próximas ações recomendadas

1. Aguardar e verificar o resultado do CI no commit `c2f67460bb9166a21652fac2a39c9864b36b1430`; corrigir novamente se necessário.
2. Fazer revisão de código e visual da PR #79 após CI verde.
3. Revisar a cadeia de PRs #63–#73 para validar dependências, escopo e checks antes de qualquer merge.
4. Depois de validar as etapas anteriores, avançar nos breakdowns dos projetos Planetary Scene, Laser Interaction Study e ATEM Mini Pro.
5. Atualizar este relatório após mudanças relevantes de estado, especialmente CI, merge, decisão de domínio e publicação.

## 10. Links de acompanhamento

- [Repositório](https://github.com/Lvc4br/LV_Portfolio)
- [Pull requests abertas](https://github.com/Lvc4br/LV_Portfolio/pulls)
- [GitHub Actions](https://github.com/Lvc4br/LV_Portfolio/actions)
- [PR #76 — Roadmap](https://github.com/Lvc4br/LV_Portfolio/pull/76)
- [PR #77 — Auditoria de evidências](https://github.com/Lvc4br/LV_Portfolio/pull/77)
- [PR #78 — Metadados técnicos](https://github.com/Lvc4br/LV_Portfolio/pull/78)
- [PR #79 — Descoberta por especialidade](https://github.com/Lvc4br/LV_Portfolio/pull/79)
- [Issue #75 — Governança](https://github.com/Lvc4br/LV_Portfolio/issues/75)

---

**Regra de atualização:** este documento é uma fotografia do estado consultado em 12/12/2026. Atualizar os estados e SHAs quando houver novos resultados; não marcar trabalho como concluído apenas porque existe uma branch ou PR.
