# M2 — Auditoria de evidências dos projetos-piloto

**Data:** 15/12/2026  
**Escopo:** auditoria documental/read-only do catálogo do portfólio e dos repositórios públicos vinculados.  
**Limite:** não houve execução local dos projetos, inspeção de arquivos-fonte 3D, teste de demos nem validação de build nesta auditoria. A existência de uma descrição no README é evidência documental, não prova de funcionamento.

## 1. Objetivo e método

Selecionar quatro casos que cubram os modelos editoriais necessários ao LV Digital Works:

1. Planetary Scene — 3D / Digital Artwork.
2. Engineering Platform — Software / Engineering.
3. NSA 2.0 + Portal CPS — Academic Case Study.
4. Laser Interaction Study — Technical Art / Study.

Foram cruzados os registros de `src/data/projects.js`, os breakdowns técnicos existentes e os READMEs dos repositórios públicos vinculados. A classificação abaixo diferencia:

- **Comprovado documentalmente:** existe registro explícito no catálogo ou documentação de origem.
- **Observável em mídia publicada:** existe imagem/vídeo referenciado pelo catálogo; a auditoria de conteúdo não inspecionou os pixels nem o arquivo-fonte.
- **Não comprovado:** não há evidência suficiente para afirmar.
- **Pendente de confirmação do autor:** requer arquivo-fonte, contexto, créditos ou validação de quem produziu.

## 2. Resumo executivo

| Projeto | Tipo editorial recomendado | Estado que pode ser publicado | Evidência disponível | Principal lacuna |
|---|---|---|---|---|
| Planetary Scene | 3D / Artwork | Estudo concluído, com renders e estudos visuais | 6 renders, 1 estudo de material e 1 wireframe descritos no breakdown | Arquivo-fonte e pipeline não disponíveis no registro |
| Engineering Platform | Software / Engineering | Projeto pessoal independente em desenvolvimento; M3 aceito, M4 em desenvolvimento no registro de 14/12 | Repositório, relatórios, registro de marcos, documentação de arquitetura e qualidade | Atualizar estado do repositório para o HEAD corrente e provar build/testes recentes |
| NSA 2.0 + Portal CPS | Academic Case Study | Proposta acadêmica; protótipos independentes em desenvolvimento; aprovação formal pendente | README da proposta, README do NSA, README do Portal CPS | Divergência documental sobre stack/estado do Portal e recorte final do TCC |
| Laser Interaction Study | 3D / Motion Study (Technical Art apenas como hipótese) | Estudo visual concluído com renders e vídeo de animação | 4 renders e 1 vídeo referenciados; breakdown descreve conteúdo | Nenhuma evidência de shader, simulação, composição ou pipeline técnico específico |

## 3. Planetary Scene — 3D / Digital Artwork

### Evidência registrada

- O catálogo classifica o projeto como 3D, estado legado `Complete`, ferramenta Blender.
- A galeria declara oito itens: seis imagens `render`, um item `material` e um item `wireframe`.
- O breakdown `src/data/planetaryBreakdown.js` descreve três grupos: composição/iluminação (seis registros), exploração de material (um registro) e forma/malha (um registro).
- O próprio breakdown registra que o repositório não documenta versão do Blender, motor/configurações de render, arquivos-fonte de cena, nós, mapas, parâmetros PBR, UVs, modificadores, geometria, polígonos, tempos ou desempenho.

### Narrativa publicável recomendada

**Planetary Scene — estudos de composição, escala e luz.**

Uma série de composições planetárias que explora relações de escala, luz e sombra, enquadramento e leitura de superfície. A apresentação pode combinar os renders finais com um estudo de material e uma visualização wireframe, identificando claramente o papel de cada imagem.

### Não afirmar sem novas evidências

- Criação procedural, Geometry Nodes, simulação orbital ou física.
- Shader ou material PBR específico, mapas de textura, UV workflow ou técnicas de composição.
- Topologia otimizada, contagem de polígonos, resolução ou performance.
- Que o wireframe representa a malha final de todos os renders.

### Ações necessárias

1. Confirmar se os oito arquivos de mídia são de autoria integral do usuário e se todos pertencem à mesma versão/cena.
2. Identificar qual render deve ser a capa e a ordem narrativa da galeria.
3. Se houver arquivo `.blend`, verificar se pode ser publicado; caso contrário, manter a descrição limitada à evidência visual.
4. Registrar ano aproximado, objetivo original e eventuais créditos/referências.

**Maturidade recomendada:** `unassessed` até que o critério de maturidade do portfólio seja definido; status editorial pode permanecer concluído como estudo, sem sugerir pipeline profissional validado.

## 4. Engineering Platform — Software / Engineering

### Evidência registrada

- O catálogo do portfólio descreve uma plataforma independente em C++20, com núcleo de domínio, CAD 2D e protótipos CAD 3D/BIM; estado legado `In progress`.
- O README do repositório declara explicitamente que é projeto pessoal e independente, não produto oficial nem iniciativa interna da EGT Engenharia.
- O README vincula relatórios de estado, pendências M1–M12, relatórios M4/M5, registro de conclusão, auditorias de qualidade, threat model e documentação da aplicação desktop CAD 2D.
- O README documenta viewport Qt/QPainter, grid, zoom/pan, seleção, snapping, camadas, grips, operações geométricas, undo/redo, DXF ASCII parcial e persistência M3; também afirma que a validação Qt permanece pendente.
- O README informa que presets e workflows existem, mas ressalta que isso não prova que builds/testes tenham sido executados em todas as plataformas.
- O catálogo do portfólio afirma M3 aceito, M4 em desenvolvimento e M5–M12 parciais/experimentais, além de pendências de build/CTest do HEAD, CI multiplataforma e integração de renderer, shell, STEP e persistência.

### Narrativa publicável recomendada

**Engineering Platform — uma plataforma independente de engenharia em evolução.**

Projeto pessoal de longo prazo para explorar uma base modular de ferramentas de engenharia, desenho e geometria computacional. A apresentação deve destacar o problema, decisões arquiteturais, evolução incremental e evidências reais do CAD 2D, sem apresentar a plataforma como produto pronto.

### Não afirmar sem novas evidências

- Produto pronto para produção ou uso profissional.
- CAD 3D/BIM completo, interoperabilidade STEP validada ou renderer integrado.
- Build/CTest aprovados no HEAD atual ou CI multiplataforma verde sem consultar execuções recentes.
- Integração, adoção ou vínculo institucional/empresarial.
- Qualquer milestone posterior como concluído apenas porque existe documentação ou código parcial.

### Ações necessárias

1. Atualizar a linha do tempo e o status com os commits/relatórios mais recentes no repositório de origem, não copiar datas antigas sem revalidar.
2. Escolher 3–5 screenshots reais do CAD 2D: viewport vazio com grid, desenho com entidades, seleção/grips, operação geométrica e estado/undo-redo. Cada captura deve corresponder a um build identificado.
3. Obter evidência do build/testes do commit representado nas capturas; registrar ambiente e limitações.
4. Confirmar quais módulos podem ser demonstrados sem apresentar protótipos conceituais como funcionalidades integradas.
5. Preservar a nota de projeto pessoal e independente.

**Maturidade recomendada:** `in-progress`; status do projeto não deve ser convertido em `completed` até que os critérios de release definidos no próprio repositório sejam satisfeitos.

## 5. NSA 2.0 + Portal CPS — Academic Case Study

### Evidência registrada

**Proposta acadêmica central**
- O README do TCC classifica o tema como proposta da equipe com aprovação acadêmica pendente.
- O objetivo proposto é projetar e desenvolver um protótipo documentado de dois produtos complementares, preservando separação entre dados privados escolares e conteúdo público.
- O documento deixa aprovação, orientação, cronograma e escopo final dependentes da ETEC/orientador.
- A proposta declara como visão ampliada — e fora do compromisso inicial — integração oficial, dados reais, ranking, memorial e outras funcionalidades institucionais.

**NSA 2.0**
- O README de `Lvc4br/NSA-teste` declara que o repositório contém apenas um protótipo React/Vite de interface.
- Estão descritos telas demonstrativas, navegação SPA, perfis simulados e dados locais.
- Não estão implementados backend, banco, autenticação real, integração institucional, persistência escolar ou autorização no servidor.
- O próprio README alerta para não inserir dados reais de estudantes.

**Portal CPS**
- O README do repositório `Lab-Tecnico-Etec/Portal-CPS-Web` descreve um projeto acadêmico independente, preparação do MVP, dados fictícios/autorizados e ausência de produto oficial, parceria ou aprovação do CPS.
- O mesmo README enumera um escopo inicial de Home, Showcase, detalhe de projeto e conteúdo editorial revisado.
- **Estado da `main` verificado nesta revisão:** o README do Portal CPS ainda apresenta Next.js como stack prevista e classifica o repositório como preparação do MVP. O arquivo `package.json` não existe na raiz; também não foram encontrados `frontend/package.json` ou `backend/requirements.txt` nos caminhos consultados da `main`. Isso não prova ausência de código em outras branches, mas impede tratar a implementação documentada em branches de trabalho como parte integrada da `main`.
- **Estado das branches/PRs de trabalho:** há PRs draft e abertas descrevendo uma base React 19 + Vite + JavaScript e FastAPI, com API pública, SQLAlchemy/Alembic e dados demonstrativos. A descrição de uma dessas PRs informa CI aprovada no commit `53bcc9c` e ainda lista validação PostgreSQL real, revisão visual, homologação e publicação como pendentes. Outra PR descreve uma fatia de autenticação editorial e gestão de conteúdo, mas também permanece draft/aberta e declara pendências de hardening e homologação. Essas descrições são evidência do trabalho proposto nas branches, não prova de merge ou release.
- **Documentação central:** `lab-central/projetos/portal-cps/README.md` descreve React + Vite + FastAPI como arquitetura atual; já `lab-central/projetos/tcc-etec/README.md` ainda diz que o repositório de implementação do Portal não foi criado e mantém a stack como referência/proposta. Há, portanto, três estados que precisam ser distinguidos: README da `main` do Portal, blueprint central e PRs de implementação.
- **Conclusão factual:** não selecionar Next.js nem React/Vite + FastAPI como stack efetivamente integrada ao produto sem identificar a branch-base aprovada e o merge correspondente. Para o case do portfólio, registrar o Portal como repositório existente com implementação em evolução por PRs; arquitetura final e estado integrado permanecem pendentes de confirmação.

### Narrativa publicável recomendada

**NSA 2.0 + Portal CPS — proposta de ecossistema digital educacional.**

Uma proposta acadêmica em desenvolvimento que investiga duas experiências complementares: um protótipo de gestão e acompanhamento escolar e um portal público para descoberta e apresentação de projetos. O case deve explicar o problema investigado, o recorte proposto, a separação de responsabilidades e os protótipos existentes, deixando explícito que a aprovação acadêmica e o escopo final ainda dependem da instituição.

### Não afirmar sem novas evidências

- TCC aprovado, orientação formal ou entrega acadêmica concluída.
- Produto oficial, parceria, patrocínio ou endosso do Centro Paula Souza/ETEC.
- Integração real NSA–Portal, autenticação institucional ou conexão com dados escolares.
- Ranking/Memorial ou funcionalidades institucionais como entregues.
- Participação individual em todas as telas/módulos sem registrar a divisão de responsabilidades da equipe.

### Ações necessárias

1. Atualizar o README central do TCC para reconhecer o repositório existente do Portal CPS.
2. Resolver a divergência de stack/estado do Portal CPS entre README, blueprint, portfólio e código atual.
3. Registrar a contribuição individual de Luca e as contribuições da equipe, com confirmação dos envolvidos.
4. Selecionar capturas reais dos dois protótipos, cada uma com data/commit e identificação do que é mock.
5. Definir com orientação acadêmica o recorte que pode ser apresentado como entrega do TCC.
6. Manter dados fictícios e nenhuma informação real de estudante nas demos públicas.

**Maturidade recomendada:** `in-progress` para os protótipos, `unassessed` para o case global até definir critérios; estado acadêmico permanece proposta/aprovação pendente.

## 6. Laser Interaction Study — 3D / Motion Study

### Evidência registrada

- O catálogo classifica o projeto como 3D, legado `Complete`, ferramenta Blender.
- Quatro imagens são declaradas como renders e existe um vídeo identificado como render de animação.
- O breakdown `src/data/laserStudyBreakdown.js` descreve feixe luminoso, geometria, detalhes de impacto/faíscas, variações de enquadramento e registro em movimento.
- O breakdown informa que não há arquivo-fonte Blender associado para inspecionar objetos, luzes, materiais ou composição.
- Não há evidência publicada de valores de emissão, nós de shader, volumetria, glow por composição, partículas, simulação física, duração técnica, FPS, resolução, motor ou tempo de render.

### Narrativa publicável recomendada

**Laser Interaction Study — estudo visual de luz e movimento.**

Um estudo de cena que explora o contraste entre um feixe luminoso, formas geométricas e enquadramentos de detalhe. Os renders e o vídeo permitem observar o resultado visual em diferentes escalas, sem atribuir técnicas de shader, partículas ou simulação ainda não documentadas.

### Classificação editorial

Com a evidência atual, o enquadramento seguro é **3D / Motion Study**. A classificação como **Technical Art** só deve ser adotada se o autor puder documentar uma contribuição técnica específica — por exemplo, ferramenta, shader, pipeline, sistema procedural ou solução reproduzível — e fornecer evidência correspondente. A presença de um efeito visual complexo, por si só, não prova Technical Art.

### Ações necessárias

1. Confirmar autoria, origem e direitos do vídeo e dos quatro renders.
2. Confirmar se o vídeo é uma animação final renderizada ou captura de viewport.
3. Identificar o papel do usuário no projeto, arquivo-fonte disponível e eventual contribuição técnica reproduzível.
4. Se não houver fonte, manter case visual curto, sem breakdown técnico especulativo.

**Maturidade recomendada:** `unassessed`; status editorial pode indicar estudo visual concluído, sem declarar pipeline técnico validado.

## 7. Regras de mídia para a migração M2

O schema normalizado deve exigir, por item de mídia:

- `kind`: natureza do arquivo (render, screenshot, reference, concept, diagram, wireframe, video, model).
- `role`: papel editorial (cover, gallery, process, technical-evidence).
- `source`: proveniência (author-created, external-reference, prototype-capture).
- `src` e `alt`: localização e descrição acessível.
- Crédito/licença quando a mídia não for integralmente autoral ou quando houver terceiros.

Não usar `kind` para expressar proveniência. Ex.: uma captura do protótipo NSA deve ser `kind: screenshot`, `role: gallery`, `source: prototype-capture`. Um render autoral pode ser `kind: render`, `role: cover`, `source: author-created`.

**Regra de publicação:** mídia sem origem confirmada não deve ser marcada automaticamente como `author-created`. Usar estado de revisão pendente no processo editorial até confirmação do autor; não inventar enum adicional sem atualizar contrato e schema.

## 8. Bloqueios e decisões pendentes

| ID | Questão | Impacto | Próxima ação |
|---|---|---|---|
| E-01 | Arquivos-fonte e autoria dos estudos 3D | Limita claims de processo e Technical Art | Confirmação do autor e inventário de arquivos |
| E-02 | Capturas atuais e reproduzíveis da Engineering Platform | Evita screenshots conceituais ou desatualizadas | Capturar build identificado e registrar commit/ambiente |
| E-03 | README da `main`, blueprint central e PRs do Portal CPS descrevem estados/stack diferentes; README do TCC ainda diz que o repo não existe | Risco de apresentar proposta ou branch draft como implementação integrada | Confirmar branch-base aprovada, revisar e integrar a documentação de origem, atualizar README do TCC e somente então fixar stack/estado público |
| E-04 | Aprovação e escopo acadêmico do TCC | Limita claims institucionais e promessa de entrega | Confirmar com orientação/ETEC |
| E-05 | Papel individual e créditos da equipe | Evita atribuição indevida | Registrar contribuição por produto/artefato |
| E-06 | Maturidade editorial não definida | Risco de confundir status com qualidade técnica | Definir rubric de maturidade separado do lifecycle |

## 9. Critérios para liberar os pilotos para migração

Um projeto só entra na migração M2 quando:

1. Título, slug, tipo e resumo forem aprovados.
2. Status refletir o estado atual e possuir evidência.
3. Maturidade for avaliada por critérios explícitos ou permanecer `unassessed`.
4. Papel/autoria e colaboração estiverem claros.
5. Ferramentas forem confirmadas.
6. Toda mídia tiver origem, tipo, papel, alt text e crédito/licença quando aplicável.
7. Limitações e afirmações não comprovadas estiverem registradas.
8. Links externos apontarem para a origem correta.
9. O template editorial correspondente tiver sido escolhido.
10. A renderização for validada sem remover campos legados necessários.

## 10. Conclusão

A evidência disponível já permite estruturar quatro narrativas distintas sem inventar resultados. Ainda não permite uma migração completa e automática:

- Planetary Scene pode seguir como case visual 3D com breakdown limitado às imagens existentes.
- Engineering Platform pode ser um case técnico de engenharia de software, desde que o estado seja sincronizado com a origem e os resultados de validação sejam datados.
- NSA 2.0 + Portal CPS deve ser tratado como proposta acadêmica com protótipos, com destaque para governança, privacidade e limites institucionais.
- Laser Interaction Study deve permanecer estudo 3D/motion até existir prova de contribuição técnica específica que justifique Technical Art.

Nenhum dos quatro está liberado para migração automática neste documento. A próxima etapa é confirmar autoria, atualizar fontes divergentes e reunir mídia verificável.

## 11. Fontes consultadas

- `src/data/projects.js` — catálogo principal do portfólio.
- `src/data/planetaryBreakdown.js` — evidências e limites de Planetary Scene.
- `src/data/laserStudyBreakdown.js` — evidências e limites de Laser Interaction Study.
- `src/data/atemMiniProBreakdown.js` — referência do nível de detalhe de um case de produto 3D.
- `Lvc4br/engineering-platform/README.md` — estado e evidências declaradas da plataforma.
- `Lvc4br/NSA-teste/README.md` — estado real do protótipo NSA.
- `Lab-Tecnico-Etec/Portal-CPS-Web/README.md` na `main` — escopo e stack prevista Next.js; caminhos de package consultados não encontrados.
- PRs draft de base React/Vite + FastAPI e de evolução do MVP no `Lab-Tecnico-Etec/Portal-CPS-Web` — descrição de escopo/CI, ainda sem merge confirmado.
- `Lab-Tecnico-Etec/lab-central/projetos/tcc-etec/README.md` — proposta acadêmica central.
