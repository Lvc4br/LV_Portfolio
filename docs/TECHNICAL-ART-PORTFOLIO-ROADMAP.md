# LV_Portfolio — Technical Art Evolution Roadmap

**Status:** proposta técnica; não representa funcionalidades já implementadas.  
**Base analisada:** `chore/portfolio-stage-10-quality-review` (PR #73, ainda aberta e sem merge).  
**Objetivo:** evoluir o portfólio para demonstrar, com evidências verificáveis, a interseção entre Technical Art, computação gráfica 3D e desenvolvimento de software.

## 1. Direção do produto

Posicionar o LV_Portfolio como:

> **3D × Code × Technical Art** — um portfólio que apresenta resultados visuais, ferramentas, processos técnicos e demonstrações interativas.

O site deve comunicar três capacidades:
1. Criar e apresentar conteúdo 3D.
2. Desenvolver ferramentas, sistemas e pipelines que apoiam a produção.
3. Explicar decisões técnicas, limitações, otimizações e resultados.

A identidade existente deve ser preservada. A referência de HUD/cartões da Maria Julia serve como inspiração de acabamento e interação, não como direção para transformar o site em um jogo.

## 2. Referências e padrões observados

| Referência | Padrão útil | Aplicação proposta |
|---|---|---|
| Maciej Sojka | Projetos apresentados por problema, processo e resultado | Estudos de caso com evidências técnicas |
| Ruiyang Zhou | Especializações e projetos agrupados por domínio | Taxonomia de Technical Art |
| James Marland | Breakdown de ferramentas, shaders e pipeline | Seções técnicas por projeto |
| Thanaphon Angsuwatthanakul | Demos gráficas executáveis no navegador | Laboratórios interativos reais |
| Justice Shultz | Competências, ferramentas e experiência organizadas | Perfil profissional mais claro |
| Maria Julia Felix | Cards com identidade, HUD discreto e modal acessível | Refinamento visual dos cards e detalhes |

As referências são inspiração; não copiar código, conteúdo, identidade ou ativos de terceiros.

## 3. Inventário da base existente

A branch analisada já contém uma base significativa:
- Home e narrativa Code-to-Reality.
- Projetos com filtros e páginas de detalhes.
- Galeria de mídia e navegação entre estudos de caso.
- Visualizador Three.js e carregamento de GLB.
- Ferramentas de inspeção do modelo, incluindo visualização técnica.
- Biblioteca de assets 3D.
- Playground de código e página de laboratório interativo.
- Páginas de experiência, competências e currículo.
- Melhorias recentes de acessibilidade, navegação e carregamento.

Este inventário é uma leitura da estrutura do código, não uma certificação de que todas as experiências foram verificadas visualmente em navegador. Antes de implementar novos recursos, conferir a implementação atual e reutilizar componentes existentes.

### Lacunas prioritárias identificadas

1. O laboratório existente deve evoluir de controles visuais genéricos para experiências gráficas reais baseadas em Three.js.
2. A categoria de Procedural 3D precisa de projetos demonstráveis antes de ser promovida como especialidade preenchida.
3. Os estudos de caso precisam de breakdowns mais consistentes: wireframe, UV, materiais, nós, pipeline, decisões e resultados, conforme aplicável.
4. A apresentação profissional deve conectar melhor 3D, programação e Technical Art, sem exagerar competências ou experiência.
5. As métricas técnicas precisam ser medidas no navegador ou derivadas de dados reais do asset; não usar valores decorativos como se fossem benchmarks.

## 4. Arquitetura de informação proposta

A navegação e as páginas atuais devem ser reaproveitadas sempre que possível. A evolução conceitual é:

- **Portfolio:** apresentação, trajetória, projetos selecionados e contato.
- **Technical Art:** projetos agrupados por especialidade.
- **Interactive Lab:** demonstrações técnicas executáveis.
- **Production Breakdown:** estudos de caso com processo e evidências.

Taxonomia sugerida para projetos:
- Procedural Art
- Shaders & Materials
- 3D Pipeline
- Tools & Automation
- Real-time Graphics
- Technical Visualization

Não publicar categorias vazias apenas para preencher a navegação. Categorias sem projetos podem permanecer como tags internas ou áreas futuras não exibidas ao visitante.

## 5. Especificação das melhorias

### 5.1 Estudos de caso técnicos — prioridade P0

Padronizar o conteúdo dos projetos principais com os campos que fizerem sentido:
- Resumo e objetivo.
- Problema ou motivação.
- Papel e contribuições individuais.
- Ferramentas e tecnologias realmente utilizadas.
- Pipeline e etapas de produção.
- Breakdown visual.
- Desafios e decisões técnicas.
- Resultado demonstrável.
- Limitações e próximos passos.
- Links para demo, repositório ou mídia, quando disponíveis.

Galeria técnica opcional por projeto:
- Resultado final.
- Wireframe/topologia.
- UV layout.
- Mapas PBR.
- Shader/material graph.
- Capturas do pipeline.
- Comparações antes/depois.

Critério de aceite:
- Conteúdo factual, sem inventar resultados, autoria, métricas ou ferramentas.
- Mídia otimizada e com texto alternativo.
- Galeria utilizável por teclado e leitores de tela.
- Projetos sem material técnico suficiente mantêm uma apresentação simples, sem placeholders enganosos.

### 5.2 Área Technical Art — prioridade P0

Criar uma apresentação clara das especialidades, reutilizando filtros e dados existentes:
- Procedural Art.
- Shaders & Materials.
- 3D Pipeline.
- Tools & Automation.
- Real-time Graphics.
- Technical Visualization.

Critério de aceite:
- Cada projeto possui categorias consistentes.
- Categorias são derivadas dos dados dos projetos, evitando listas duplicadas.
- Não atribuir domínio ou experiência profissional sem evidência.
- Layout responsivo e compatível com navegação por teclado.

### 5.3 Material & Shader Lab — prioridade P1

Evoluir o laboratório atual para um material 3D real no Three.js:
- Controles de cor, roughness e metalness.
- Intensidade e direção de luz.
- Exposição e ambiente, quando suportados.
- Presets claramente identificados.
- Reset para estado inicial.
- Demonstração do material aplicado ao objeto.

Critério de aceite:
- Controles alteram propriedades reais do material.
- Estado inicial e reset são determinísticos.
- Sem dependência de React Three Fiber ou Drei.
- Limpeza de geometria, materiais, texturas e listeners no unmount.
- Fallback informativo se WebGL não estiver disponível.
- Respeitar prefers-reduced-motion e dispositivos com limitações.

### 5.4 Procedural Geometry Lab — prioridade P1

Construir uma experiência paramétrica pequena e focada, somente após definir um caso de uso concreto:
- Parâmetros limitados e compreensíveis.
- Atualização previsível da geometria.
- Presets e reset.
- Explicação da lógica de geração.

Critério de aceite:
- Geometria realmente gerada a partir dos parâmetros.
- Limites para impedir configurações que travem o navegador.
- Descarte de geometrias antigas.
- Não apresentar Geometry Nodes do Blender como executável no navegador; explicar quando o resultado for uma implementação web inspirada no fluxo procedural.

### 5.5 3D Asset Inspector — prioridade P1

Evoluir o visualizador e a biblioteca existentes, sem criar um segundo visualizador:
- Metadados do GLB: dimensões, nós, malhas, materiais e animações.
- Wireframe e inspeção da hierarquia.
- Tamanho do arquivo e estado de carregamento.
- Validação básica de conteúdo e mensagens de erro compreensíveis.

Critério de aceite:
- Métricas calculadas a partir do modelo carregado.
- Dados indisponíveis são omitidos ou identificados, nunca estimados.
- Teste de carregamento usando `assets/cubo.glb`.
- Carregamento e inspeção não bloqueiam a página inteira.
- Recursos Three.js liberados corretamente.

### 5.6 Performance Lab — prioridade P1

Demonstrar otimização com medições reproduzíveis:
- Tamanho do arquivo.
- Tempo de carregamento medido.
- Contagem de malhas, materiais, triângulos e texturas.
- FPS ou frame time apenas quando medidos em runtime e identificados como dependentes do dispositivo.
- Comparações antes/depois com condições documentadas.

Critério de aceite:
- Nenhuma métrica fixa ou inventada.
- Explicar ambiente e limitações da medição.
- Não coletar ou transmitir telemetria pessoal.
- Não executar benchmarks automáticos agressivos em dispositivos móveis.

### 5.7 Cards e identidade visual — prioridade P2

Aprimorar os cards existentes com:
- Acento visual por projeto.
- Moldura técnica/HUD discreta.
- Zoom sutil na mídia.
- Tilt de baixa amplitude apenas em dispositivos adequados.
- Tags, categoria e estado.
- Ações claras para detalhes, demo e código.

Critério de aceite:
- Não prejudicar legibilidade, contraste ou navegação por teclado.
- Sem tilt em touch, reduced motion ou dispositivos sem hover.
- Sem animação essencial para compreender o conteúdo.
- Não usar falsas etiquetas de IA, confiança ou desempenho.

### 5.8 Perfil profissional PT/EN — prioridade P2

Revisar apresentação de competências, experiência, formação, currículo e links:
- Agrupar competências por domínio.
- Distinguir experiência, estudo e interesse.
- PT/EN consistente.
- PDF somente quando houver arquivo atualizado e validado.
- Links externos com atributos de segurança adequados.

Critério de aceite:
- Sem alegações profissionais não comprovadas.
- Tradução equivalente entre idiomas.
- Links e arquivo testados.
- Não alterar URL canônica/OG até decisão explícita sobre domínio oficial.

## 6. Ordem de execução

| Etapa | Escopo | Prioridade | Dependência |
|---|---|---|---|
| 11 | Esta especificação e inventário | Concluída nesta PR | PR #73 |
| 12 | Auditoria de conteúdo e modelo de dados dos estudos de caso | P0 | Etapa 11 |
| 13 | Estrutura de categorias Technical Art | P0 | Etapa 12 |
| 14 | Breakdown técnico nos projetos prioritários | P0 | Etapa 12 |
| 15 | Material & Shader Lab | P1 | Visualizador existente |
| 16 | Procedural Geometry Lab | P1 | Definir primeiro experimento |
| 17 | Evolução do Asset Inspector | P1 | Visualizador existente |
| 18 | Métricas do Performance Lab | P1 | Inspector |
| 19 | Refinamento dos cards e interações | P2 | Categorias e conteúdo |
| 20 | Perfil PT/EN e currículo | P2 | Auditoria de conteúdo |
| 21 | Revisão integrada de UX, acessibilidade e performance | P0 | Etapas anteriores |

Cada etapa de implementação deve ter branch e PR próprios, baseadas na etapa anterior, em Draft enquanto estiver em desenvolvimento. Não fazer merge na main sem instrução explícita.

## 7. Restrições técnicas obrigatórias

- React 19 + Vite.
- Three.js direto; não adicionar React Three Fiber ou Drei.
- Não adicionar Tailwind.
- GSAP e @gsap/react são as únicas bibliotecas de animação permitidas.
- Não adicionar Motion ou bibliotecas concorrentes.
- Preservar o motor `threeViewerEngine.js`.
- Reutilizar o visualizador existente.
- Manter testes com Vitest; mocks para GSAP/ScrollTrigger quando aplicável.
- Respeitar `prefers-reduced-motion`.
- Não usar scroll pin ou animações pesadas em mobile, reduced motion ou sem WebGL.
- Não alterar backend, banco, deploy ou workflows nesta trilha de frontend sem solicitação específica.
- Não alterar URLs canônicas/Open Graph sem decisão do domínio.
- Cada PR deve executar lint, testes e build aplicáveis; declarar explicitamente o que não foi verificado.

## 8. Critérios globais de qualidade

- A experiência principal funciona sem WebGL.
- Layout responsivo em mobile, tablet e desktop.
- Acessibilidade por teclado, foco visível, nomes acessíveis e contraste.
- Lazy loading para conteúdo 3D pesado.
- Recursos gráficos e listeners limpos no unmount.
- Testes para estados de erro, carregamento, fallback e reduced motion.
- Sem métricas, depoimentos, competências ou resultados inventados.
- Sem cópia de código ou ativos das referências.
- Sem regressões na experiência atual.

## 9. Fora de escopo nesta trilha

- Integração com o backend não relacional em desenvolvimento.
- Painel administrativo ou CMS.
- Nova identidade visual completa.
- Migração de framework ou reescrita do portfólio.
- Compra ou criação automática de ativos 3D.
- Publicação de projetos ainda não concluídos como trabalhos finalizados.

## 10. Próximo passo

Começar pela Etapa 12: auditar o conteúdo e o modelo de dados dos estudos de caso existentes. Identificar quais projetos têm material suficiente, quais precisam de novas capturas e quais devem permanecer sem breakdown até que existam evidências. Só então alterar a estrutura de dados ou interface.

**Resultado esperado:** um portfólio que prove a capacidade técnica por meio de projetos reais, processos explicados e experiências executáveis — não apenas por efeitos visuais.
