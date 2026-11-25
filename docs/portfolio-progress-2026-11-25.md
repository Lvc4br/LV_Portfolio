# Evolução do portfólio — 25/11/2026

## Controle de versão e publicação

- Repositório: `Lvc4br/LV_Portfolio`
- Branch de trabalho: `fix/mobile-scroll-performance-ptbr`
- PR de acompanhamento: [#19](https://github.com/Lvc4br/LV_Portfolio/pull/19), mantido em Draft.
- Head de código anterior à atualização desta nota: `afe7c5a637f82c09325dbfc4e554ae94ebe65374`.
- `main`: não alterada.
- Produção: não alterada.
- Nenhum merge ou deploy de produção foi realizado.
- A verificação de status do commit retornou bloqueio Vercel `build-rate-limit`; não há preview novo validado para este head.

## 1. Identidade visual Atelier Silver

- Tema escuro consolidado em Graphite & Titanium.
- Tema claro consolidado em Porcelain & Steel.
- Tokens semânticos para superfícies, textos, bordas, foco, estados, sintaxe de código, cubo 3D e visualizador.
- Removidos os antigos reflexos vermelhos do CSS responsivo e o efeito cromático ciano/magenta do título.
- Botões ativos e filtros agora usam o token de contraste do tema.
- Barra de cor do navegador sincronizada com os novos temas.
- Script inicial no `index.html` aplica preferência salva ou do sistema antes da primeira pintura, evitando flash de tema.
- Contraste do tema claro reforçado para textos auxiliares e estados semânticos.

## 2. Projetos e estudos de caso

- Criado um componente de diagramas arquiteturais para Nexo Analytics, Java Lab, SFI e Universal CI/CD.
- Diagramas são identificados como arquitetura conceitual, planejada ou em evolução, conforme a evidência disponível.
- Java Lab, SFI e Universal CI/CD receberam estudos de caso em português com objetivo, fluxo, tecnologias, escopo e limitações.
- Universal CI/CD agora aponta para o repositório verificado e exibe um trecho original do script PowerShell com aprovação explícita.
- A página Universal CI/CD documenta a versão `0.5.0-dev`, PowerShell 7.2+, adaptadores com maturidade variável, templates de CI e ausência de sandbox/deploy remoto.
- Universal CI/CD inclui um trecho original de `cicd.ps1` com aprovação explícita e timeout configurável.
- Todos os projetos não planejados agora precisam de pelo menos três seções de estudo de caso e uma seção explícita de resultado, evidência, entrega ou escopo.
- As páginas 3D continuam com galerias de imagens e estudos de caso; os espaços de modelo por projeto só serão substituídos quando houver arquivos GLB/glTF próprios.

## 3. Experiência 3D

- O visualizador da Home apresenta agora um estudo procedural de componente industrial, em vez do antigo objeto abstrato.
- Materiais, iluminação, fundo e piso seguem os tokens dos temas.
- O visualizador permanece sob demanda e pausa fora da viewport ou quando a página fica oculta.
- Ajustado o piso para apoiar o objeto procedural e modelos GLB/glTF importados.
- Corrigida a camada de ativação para que o botão seja interativo.
- ProjectDetail está preparado para mostrar um ThreeJSViewer quando um projeto receber `modelUrl`; enquanto isso, mantém um espaço reservado transparente.

**Limitação atual:** o estudo procedural não é um modelo de um projeto real. Para demonstrar ATEM Mini Pro, Playdate, Coliseu ou outros trabalhos de forma interativa, ainda são necessários exports GLB/glTF desses modelos, com materiais e texturas.

## 4. Programação e demonstrações

- Exemplos executáveis do playground alinhados à paleta Atelier Silver.
- Prévia em iframe continua isolada com `sandbox="allow-scripts"`, sem `allow-same-origin`.
- Adicionada Content Security Policy ao documento de prévia para bloquear conexões externas, formulários, objetos e recursos não explicitamente permitidos.
- Iframe com carregamento lazy.
- Trecho real do Universal CI/CD incluído na página do projeto; exemplos do playground continuam identificados como demonstrações independentes, não como versões dos projetos reais.

## 5. Qualidade técnica e testes adicionados

- Teste automatizado de contraste para tokens de texto, acento e estados nos temas claro e escuro (limiar WCAG AA 4.5:1).
- Teste para exigir estudo de caso em todo projeto não planejado.
- Testes para diagramas arquiteturais e fonte do Universal CI/CD.
- Teste para a presença do botão acessível de ativação 3D.
- Testes para a persistência do tema, contraste AA dos tokens e isolamento/CSP do playground.
- Os testes, lint e build **ainda não foram executados neste checkpoint**.
- A validação visual em navegador desktop e celular também está pendente.

## Pendências para concluir a evolução

1. Executar `npm ci`, `npm test`, `npm run lint` e `npm run build` em ambiente local ou CI disponível.
2. Resolver ou aguardar a liberação do limite de builds da Vercel antes de gerar um preview novo.
3. Inspecionar visualmente todas as rotas, temas, breakpoints, galerias, formulários e o visualizador 3D.
4. Receber os exports GLB/glTF dos modelos reais para substituir os espaços reservados de 3D por projeto.
5. Receber capturas reais de Nexo Analytics, Java Lab e SFI para enriquecer os estudos de caso sem usar imagens ilustrativas como se fossem telas implementadas.
6. Validar links externos e revisar estados dos projetos antes de tornar o PR pronto para revisão.

## Regra de liberação

Manter `main` e produção intactas até que os testes, a inspeção visual e as revisões de conteúdo estejam concluídos. Merge e publicação continuam dependendo de autorização explícita.


## Formulário de contato — atualização

- O usuário confirmou que o formulário funciona e que recebe as mensagens enviadas.
- O formulário é considerado operacional para a versão atual; não é necessário reconstruí-lo nem criar banco de dados antes da publicação.
- Banco de dados próprio, histórico centralizado e melhorias de gestão ficam no roadmap.
- Ainda revisar privacidade, retenção e mitigação de spam durante a QA final. Esta confirmação de funcionamento não equivale a teste independente.


## Fechamento técnico — atualização final (25/11/2026)

- Biblioteca 3D evoluiu para IndexedDB schema v2, com marcador de seed persistente para não repor itens após exclusão total.
- Validação GLB passou a conferir assinatura, versão, tamanho declarado e primeiro chunk JSON; importação limitada a 100 MB.
- Importação de catálogo JSON limitada a 5 MB e 1.000 registros, com IDs novos e sinalização correta de ausência de binários.
- Ações de download e cópia de metadados receberam tratamento de ciclo de vida e feedback.
- Preferência Nexo protegida para prerender e testada por novos casos unitários adicionados ao repositório (execução ainda não confirmada).
- Corrigido landmark main aninhado na rota de currículo.
- Workflow CI atualizado para PR Draft e sincronizações.
- Checklist atualizado em `docs/release-checklist-atelier-silver.md`.
- Auditoria atualizada em `docs/pre-release-audit-followup-2026-11-25.md`.

**Bloqueios externos/execução:** não há Preview Vercel do HEAD final devido ao status `build-rate-limit` no plano Hobby; o ambiente local não conseguiu resolver `github.com`, impedindo clone e execução local. O Preview READY disponível é de um commit anterior e não certifica as correções atuais. CI, testes, lint, build, Lighthouse e inspeção manual permanecem não confirmados. PR #19 continua Draft; produção e `main` permanecem intactas.


### CI executado após correções
- GitHub Actions #45611781763 concluiu com sucesso no commit de código `44127621b9a601873b06c0d634cede9d82399e11`.
- `npm ci`: sucesso; `npm audit` e `npm audit --omit=dev`: 0 vulnerabilidades.
- `npm run lint`: sucesso.
- `npm test`: 85 testes aprovados em 18 arquivos.
- `npm run build`: sucesso; prerender de 21 rotas.
- O build mantém aviso de chunk Three.js 742,80 kB (187,70 kB gzip), separado e importado sob demanda.
- Atualizações subsequentes foram apenas documentação/checklist; CI do HEAD após essas atualizações deve ser reconfirmado.
- Vercel segue com `build-rate-limit`; sem Preview do HEAD atual e sem QA visual em browser.
