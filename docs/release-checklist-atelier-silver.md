# Checklist de liberação — Atelier Silver

Última revisão estática: 25/11/2026  
Branch: `fix/mobile-scroll-performance-ptbr` · PR #19

Este checklist diferencia correções feitas no código de verificações executadas. Não marcar runtime, build ou inspeção visual como concluídos sem evidência.

## Correções aplicadas nesta rodada
- [x] IndexedDB schema v2 inclui marcador persistente de catálogo inicializado; apagar todos os assets não repõe automaticamente o catálogo seed.
- [x] Importação GLB valida assinatura, versão 2.0, tamanho declarado e primeiro chunk JSON; limite de 100 MB.
- [x] Importação JSON limita o arquivo a 5 MB e 1.000 documentos, valida JSON e cria IDs novos para evitar sobrescrita.
- [x] Catálogos importados são identificados como metadados sem binário; não exibem ação de download sem arquivo disponível.
- [x] URL temporária de download tem revogação adiada; cópia de metadados fornece feedback e trata indisponibilidade.
- [x] Preferência Nexo é segura durante prerender (sem acesso a localStorage no servidor) e persiste no navegador.
- [x] Página de currículo deixou de criar landmark `main` aninhado dentro do landmark principal da aplicação.
- [x] CI passa a executar também em PRs Draft e em eventos `synchronize`/edição.
- [x] Adicionados testes unitários para validação estrutural GLB, limites de importação e preferência de privacidade Nexo.

## 1. Integridade automatizada — ainda precisa de execução
- [ ] `npm ci`
- [ ] `npm run lint`
- [ ] `npm test` — inclui os novos testes `assetLibrary.test.js` e `Privacy.test.jsx`
- [ ] `npm run build`
- [ ] `npm audit` e `npm audit --omit=dev`
- [ ] Confirmar prerender, sitemap e canonical sem rotas ausentes ou duplicadas.
- [ ] Conferir logs de build, warnings e console.

## 2. Conteúdo, projetos e mídia
- [ ] Revisar títulos, descrições e estados de todos os projetos em português.
- [ ] Conferir links externos e repositórios.
- [ ] Revisar galerias 3D e textos alternativos.
- [ ] Capturas reais dos projetos de software (Nexo, Java Lab e SFI) são melhoria editorial; diagramas devem continuar identificados como arquitetura.
- [ ] Não apresentar modelos específicos como disponíveis até que GLB/glTF real esteja conectado e testado.

## 3. Desktop, mobile e acessibilidade
- [ ] Testar larguras 320, 360, 390, 768, 1024 e desktop largo; verificar overflow horizontal.
- [ ] Testar scroll, navbar, âncoras, filtros, galerias, alternância de tema, terminal, playground, viewer 3D, rodapé e rotas lazy.
- [ ] Testar teclado, foco visível, controles e saída de fullscreen.
- [ ] Testar tema claro/escuro, preferência do sistema, persistência e `prefers-reduced-motion`.
- [ ] Fazer auditoria de landmarks, títulos, labels, contraste e textos alternativos.
- [ ] Verificar falha WebGL e fallback.

## 4. Formulário e privacidade
- [x] O proprietário confirmou que o formulário recebe mensagens. Isso não substitui um novo teste controlado de estados de sucesso/falha.
- [ ] Revisar validação, feedback de envio e checkbox de ciência do aviso.
- [ ] Confirmar retenção e hospedagem do endpoint Nexo/Getform com as configurações das contas.
- [ ] Conferir que não há secrets ou dados pessoais indevidos no bundle, logs ou repositório.
- [ ] Vercel Web Analytics e Nexo têm controles distintos; o opt-out atual cobre Nexo, não o Vercel Web Analytics.

## 5. SEO, performance e publicação
- [ ] Verificar title, description, canonical, Open Graph, robots e sitemap para todas as rotas.
- [ ] Verificar HTTP status e links quebrados.
- [ ] Rodar Lighthouse ou equivalente em Home e páginas representativas (mobile e desktop).
- [ ] Conferir imagens, dimensões, compressão, lazy loading e layout stability.
- [ ] Confirmar carregamento 3D sob demanda e fallback.
- [ ] Obter Preview READY correspondente ao HEAD final.
- [ ] Inspecionar visualmente o Preview em desktop e celular.
- [ ] Revisar PR e obter autorização explícita para merge/publicação.

## Registro desta revisão
- HEAD de código validado: `44127621b9a601873b06c0d634cede9d82399e11` (antes da atualização documental abaixo).
- CI GitHub Actions #45611781763: sucesso; lint, 85 testes, build e auditorias npm aprovados.
- Vercel: o commit final ainda não tem Preview localizado; o status reportado pelo Vercel indica limite de builds do plano Hobby.
- Preview anterior READY: `ebccd4a003d195e9c0b6f000c658888ee018bd0d` (não é o HEAD atual).
- Inspeção visual: não executada.
- Formulário: recebimento confirmado pelo proprietário; novo envio controlado não executado.
- Merge/publicação: não autorizados nesta etapa.

**Regra de liberação:** não inferir aprovação por ausência de erro. Manter `main` e produção intactas até CI, Preview, inspeção e autorização explícita.
