# Auditoria de conteúdo — estudos de caso e evidências técnicas

**Etapa:** 12  
**Base:** `docs/portfolio-stage-11-technical-art-roadmap`  
**Escopo:** auditoria documental de `src/data/projects.js`, `src/data/ptBRProjectContent.js`, `src/pages/ProjectDetail.jsx`, `src/pages/Gallery3D.jsx` e `assets/catalog.json`.  
**Importante:** esta auditoria avalia os dados e as mídias referenciadas no código. Não equivale a inspeção visual de todas as imagens, arquivos Blender ou modelos em execução.

## 1. Diagnóstico

A estrutura atual já oferece:
- Conteúdo de projeto em inglês e localização pt-BR.
- Galerias com classificação de mídia (`render`, `reference`, `concept`, `material`, `wireframe`, `screenshot`, `interface`).
- Seções de estudo de caso.
- Avisos explícitos para projetos em andamento e referências que não são o resultado 3D.
- Navegação contextual para visualizador, vídeo, galeria, arquitetura, processo e código.

A limitação principal não é ausência de páginas. É a profundidade e consistência das evidências. Vários estudos de caso têm apenas dois ou três parágrafos narrativos; faltam registros verificáveis de pipeline, decisões, ferramentas específicas, limitações e resultados técnicos.

## 2. Matriz de prontidão dos projetos

| Projeto | Evidência já descrita no código | Potencial de breakdown | Lacuna antes de publicar |
|---|---|---|---|
| ATEM Mini Pro | Cinco renders: ângulos, topo e conexões; Blender | Alto — product visualization | Capturas de viewport/wireframe, materiais, iluminação e processo real, se disponíveis |
| Playdate Console | Cinco renders, vídeo 360° e Blender; modelo interativo removido por corrupção em 18/12/2026 | Alto — modelagem e apresentação de produto | Reexportar e validar um novo GLB antes de reintegrar o visualizador; capturas de malha, materiais e configuração do vídeo |
| Colosseum | Doze pranchas de referência histórica; projeto em andamento | Alto no futuro — visualização arquitetônica | Modelo 3D atual, evidência de modelagem e separação entre fonte histórica e interpretação |
| Constelação Floral | Painel conceitual e três moodboards; conceito em desenvolvimento | Médio — direção de arte e design de conceito | Renders/modelos 3D e evidência de processo técnico antes de classificá-lo como Technical Art |
| Coca-Cola Bottle | Duas renderizações com iluminação distinta; Blender | Médio — materiais e iluminação | Wireframe, setup de iluminação, shader/material e processo, se registrados |
| Planetary Scene | Oito mídias, incluindo material study e wireframe; Blender | Muito alto — materiais, composição e estrutura de cena | Identificar o que o wireframe representa; capturas de nós/shader e parâmetros reais |
| Laser Interaction Study | Quatro renders e vídeo de animação; Blender | Alto — look development, iluminação e animação | Breakdown de emissor, efeito, composição, animação e método efetivamente usado |
| Ice Cream Panda | Capturas de interface e modal; HTML, CSS e JavaScript | Médio — front-end e UX, não Technical Art 3D | Confirmar repositório correto; manter aviso atual de que o link não foi verificado |
| Pizzeria Website | Wireframes desktop/mobile, protótipo e componentes Figma | Médio — UX/UI e processo de produto | Implementação front-end ainda não concluída; manter protótipo claramente identificado |
| Java Fundamentals | Repositório acadêmico, exercícios e trecho de código | Baixo para Technical Art; útil para fundamentos de programação | Organizar como arquivo acadêmico, sem competir com projetos principais |

## 3. Seleção recomendada para a primeira leva

### Grupo A — publicar breakdown técnico primeiro

**1. Planetary Scene**
- Usar a galeria atual para separar resultado, estudo de material e wireframe.
- Adicionar imagens do processo no Blender somente se existirem.
- Explicar iluminação, composição e material apenas no nível comprovado pelo projeto.
- Não afirmar uso de shader procedural, Geometry Nodes ou simulação sem evidência.

**2. Laser Interaction Study**
- Organizar o vídeo como demonstração do resultado em movimento.
- Separar renders de contexto e detalhes do feixe/impacto.
- Documentar como o efeito foi produzido somente após conferir o arquivo-fonte ou capturas do Blender.
- Não afirmar simulação física ou VFX procedural sem comprovação.

**3. ATEM Mini Pro**
- Estruturar o projeto como visualização de produto.
- Usar as vistas superior e traseira para explicar legibilidade, proporção e detalhes.
- Solicitar/produzir capturas reais de wireframe, materiais e iluminação.
- Manter explícito que o projeto é visualização 3D, não CAD validado para fabricação.

### Grupo B — evoluir após coleta de evidências

**4. Playdate Console**
- O GLB anterior foi removido por corrupção em 18/12/2026; o visualizador permanece em espaço reservado até uma nova exportação.
- Validar o novo GLB e sua correspondência com as renderizações antes de publicá-lo.
- Validar o vídeo 360°.
- Adicionar breakdown de modelagem, materiais e detalhes físicos somente com evidências.

**5. Coca-Cola Bottle**
- Comparar as duas condições de iluminação.
- Adicionar estudo de material/condensação caso os arquivos de cena ou capturas estejam disponíveis.

### Grupo C — manter status atual e não superpromover

**6. Colosseum**
- Manter o aviso de pesquisa em andamento.
- Não chamar as pranchas de referência de renders ou resultados 3D.
- Futuro breakdown pode incluir fontes, escala, interpretação, modelagem e validação, separando fatos históricos de decisões artísticas.

**7. Constelação Floral**
- Manter como conceito em desenvolvimento.
- Não classificar como shader, procedural ou produção 3D enquanto não houver evidência correspondente.

## 4. Problemas de consistência de conteúdo

1. **Estudos de caso com profundidade desigual:** alguns projetos têm seções detalhadas, outros possuem somente objetivo e direção visual.
2. **Campos narrativos sem estrutura semântica:** títulos livres dificultam apresentar dados técnicos padronizados e comparar projetos.
3. **Categorias misturam disciplina e capacidade:** `category`/ `area` atuais atendem à navegação existente, mas não são suficientes para filtrar Technical Art.
4. **Evidência e narrativa estão misturadas:** texto explicativo pode parecer uma prova de processo mesmo quando só existem renders finais.
5. **Localização duplicada:** conteúdo inglês e pt-BR precisa permanecer sincronizado quando os estudos forem ampliados.
6. **Modelo interativo do Playdate:** o GLB anterior foi removido por corrupção; não associar o futuro arquivo às renderizações até validar a nova exportação.
7. **Links de projeto:** preservar a cautela existente no Ice Cream Panda; não expor link de repositório sem confirmar sua correspondência.

## 5. Modelo de conteúdo recomendado

Evoluir gradualmente o modelo de projeto para campos opcionais, sem reescrever todos os dados de uma vez:

- `disciplines`: disciplinas visuais existentes.
- `specialties`: especialidades técnicas comprovadas.
- `evidence`: registros de mídia com tipo, legenda, texto alternativo e contexto.
- `workflow`: etapas do processo realmente documentadas.
- `technicalDetails`: ferramentas, técnicas, decisões e limitações verificadas.
- `measurements`: métricas reais, com unidade, método e contexto de medição.
- `contributions`: autoria e responsabilidade individual ou em equipe.

Compatibilidade:
- Preservar `category`, `area`, `tools`, `gallery` e `caseStudy` até que migração e testes estejam concluídos.
- Não converter texto livre em afirmações técnicas automaticamente.
- Campos novos devem ser opcionais.
- PT/EN deve continuar com equivalência de conteúdo.
- Não criar categoria pública se nenhum projeto puder sustentá-la.

## 6. Tags técnicas propostas e critérios

Tags não devem ser atribuídas por inferência a partir do nome ou da aparência de uma imagem.

| Tag | Evidência mínima |
|---|---|
| Product Visualization | Modelo/render de produto identificável |
| Material & Lighting | Estudo de material, setup de luz ou comparação documentada |
| Wireframe & Topology | Captura da malha ou dados reais do modelo |
| Animation | Vídeo ou timeline de animação do projeto |
| Procedural Modeling | Grafo/nós, script ou explicação reproduzível do processo |
| Shader Development | Nós, código de shader ou parâmetros do material |
| Real-time 3D | Demo executável em runtime e tecnologia identificada |
| Pipeline & Automation | Ferramenta/script e descrição do fluxo automatizado |
| Technical Visualization | Desenhos, modelo e finalidade técnica contextualizados |

## 7. Coleta de evidências pendentes

Antes de enriquecer os estudos de caso, reunir os seguintes materiais, quando existirem:
- Arquivos .blend ou capturas do viewport.
- Wireframes e topologia.
- Shader/material graphs.
- UVs e mapas de textura.
- Configuração de iluminação/câmeras.
- Timeline e etapas de animação.
- Exportações GLB e validação no visualizador.
- Repositórios e commits que comprovem scripts/ferramentas.
- Capturas comparativas antes/depois, com condições conhecidas.

Não bloquear o avanço do site esperando materiais inexistentes: melhorar primeiro a estrutura narrativa e publicar somente as evidências já disponíveis.

## 8. Critérios de aceite da auditoria

- Projetos agrupados em A/B/C conforme prontidão.
- Nenhuma evidência visual confundida com resultado final.
- Riscos de conteúdo registrados.
- Modelo futuro de conteúdo definido sem quebra imediata de compatibilidade.
- Nenhuma mudança de runtime ou dependência nesta etapa.

## 9. Próxima etapa

**Etapa 13:** introduzir metadados opcionais de disciplinas e especialidades técnicas nos dados dos projetos, mantendo a navegação atual e adicionando testes de consistência. Começar com tags comprovadas nos projetos A; deixar tags ainda não comprovadas ausentes. Não alterar o visual da galeria até que a camada de dados esteja validada.
