# Auditoria de pré-publicação — continuação (25/11/2026)

## Escopo
Revisão estática da branch `fix/mobile-scroll-performance-ptbr` após correções na biblioteca 3D, privacidade e rotas. Não foi possível executar `npm ci`, lint, testes, build ou navegador neste ambiente; esta auditoria não certifica runtime.

## Correções confirmadas no código
- Formulário Getform: o proprietário confirmou que recebe mensagens. O componente mantém validação HTML, limite de 280 caracteres, checkbox obrigatório de ciência do aviso, estados de envio/sucesso/erro e POST para Getform.
- CodePlayground: iframe usa sandbox `allow-scripts` sem `allow-same-origin`, com CSP que bloqueia conexões externas, formulários, objetos e base-uri.
- ThreeJSViewer: Three.js e GLTFLoader são importados sob demanda; o usuário ativa a cena explicitamente. Há controles de rotação/zoom por mouse, toque e teclado, fullscreen, resize/visibility observers, tratamento de contexto perdido e fallback de erro. Teste visual real ainda pendente.
- Nexo tracker: respeita Do Not Track e a chave de opt-out persistente `portfolio-analytics-opt-out`. A página de privacidade controla apenas Nexo; Vercel Web Analytics permanece separado. O código não envia nome, e-mail ou conteúdo da mensagem ao endpoint Nexo.
- Página de privacidade: leitura de preferência agora é segura durante prerender, sem acessar `localStorage` no servidor.
- Currículo: o landmark `main` interno foi substituído por `div`, evitando landmark principal aninhado dentro do `main` global.
- Biblioteca 3D: IndexedDB v2 tem marcador de seed persistente; excluir todos os itens não replanta catálogo. GLB valida magic, versão, tamanho declarado e primeiro chunk JSON; importação JSON tem limites e IDs novos. Catálogos importados não alegam conter binários.
- Testes adicionados para validação GLB, limites de catálogo e preferência Nexo; ainda aguardam execução no CI.

## Validação automatizada e deploy
- O CI workflow foi atualizado para executar também em PR Draft e eventos `synchronize`/edição.
- GitHub Actions #45611781763 concluiu com sucesso: `npm ci`, auditorias npm geral/produção (0 vulnerabilidades), lint, 85 testes em 18 arquivos e build.
- Pré-renderização concluiu 21 rotas.
- O build emite aviso informativo de chunk Three.js (742,80 kB sem gzip / 187,70 kB gzip); o módulo é separado e carregado sob demanda.
- O status Vercel para a branch reporta falha `build-rate-limit` do plano Hobby.
- Não foi encontrado Preview para o HEAD mais recente; a validação de CI aplica-se ao SHA `44127621b9a601873b06c0d634cede9d82399e11` antes das atualizações documentais.
- Preview READY anterior: commit `ebccd4a003d195e9c0b6f000c658888ee018bd0d`; não representa as correções mais recentes.
- A validação anteriormente registrada no PR para `e11c1e5` é histórica e não certifica os commits posteriores.

## Pendências que exigem ambiente de execução
1. Reexecutar CI após atualizações documentais ou confirmar que o HEAD final contém apenas documentação adicional; o código passou em CI no SHA `44127621b9a601873b06c0d634cede9d82399e11`.
2. Obter Preview READY do HEAD e verificar HTTP status, title, canonical, sitemap e rotas de projetos.
3. QA manual em desktop/celular: scroll, navbar, âncoras, filtros, galerias, tema, impressão do currículo, playground, viewer 3D (ativação, GLB, fallback, fullscreen, drag, zoom e teclado).
4. Confirmar retenção/hospedagem do endpoint Nexo e provedores nas configurações das contas; a implementação não permite inferir essas configurações.
5. Fazer novo envio controlado do formulário, caso seja necessária evidência técnica independente; o recebimento já foi confirmado pelo proprietário.
6. Lighthouse ou equivalente e revisão de acessibilidade/contraste/reduced motion.

## Não bloqueadores da primeira versão
- Banco remoto e sincronização da biblioteca.
- Exportação ZIP com arquivos binários.
- GLB/glTF específico em cada estudo de caso.
- Capturas reais adicionais de Nexo, Java Lab e SFI quando os produtos tiverem evidências visuais disponíveis.

## Estado de publicação
PR #19 continua Draft. Nenhum merge na `main` ou deploy de produção foi realizado. A publicação permanece bloqueada até CI, Preview do HEAD, inspeção visual e autorização explícita.
