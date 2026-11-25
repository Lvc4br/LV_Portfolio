# Checklist de liberação — Atelier Silver

Última revisão: 25/11/2026  
Branch: `fix/mobile-scroll-performance-ptbr` · PR #19 · HEAD `b6ec5403cf597e5350eadbd7e26a061a0618aba5`

Este checklist diferencia correções no código de verificações executadas. Não marcar runtime, build ou inspeção visual como concluídos sem evidência.

## 1. Integridade automatizada

- [x] CI #491 no HEAD `b6ec5403cf597e5350eadbd7e26a061a0618aba5`: sucesso.
- [x] `npm ci`, auditoria geral e auditoria de dependências de produção.
- [x] ESLint.
- [x] 89 testes automatizados.
- [x] Build de produção.
- [x] Build para GitHub Pages no subpath `/LV_Portfolio/`.
- [x] Corrigida a regressão anterior de sitemap/base path identificada na CI #488.
- [ ] QA em navegador no endereço final, após publicação autorizada.
- [ ] Conferir console, warnings, canonical, sitemap, robots e rotas diretas no ambiente publicado.

Execução validada: [GitHub Actions #491](https://github.com/Lvc4br/LV_Portfolio/actions/runs/45622922034).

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
- [ ] Auditar landmarks, títulos, labels, contraste e textos alternativos.
- [ ] Verificar falha WebGL e fallback.

## 4. Formulário e privacidade

- [x] O proprietário confirmou que o formulário recebe mensagens. Isso não substitui novo teste controlado dos estados de sucesso/falha.
- [ ] Revisar validação, feedback de envio e checkbox de ciência do aviso.
- [ ] Confirmar retenção e hospedagem do endpoint Nexo/Getform com as configurações das contas.
- [ ] Conferir que não há secrets ou dados pessoais indevidos no bundle, logs ou repositório.
- [x] Removido Vercel Web Analytics do bundle e das dependências do portfólio; Nexo permanece como integração externa opcional e independente.

## 5. SEO, performance e publicação

- [ ] Verificar title, description, canonical, Open Graph, robots e sitemap para todas as rotas no ambiente publicado.
- [ ] Verificar HTTP status e links quebrados.
- [ ] Rodar Lighthouse ou equivalente em Home e páginas representativas (mobile e desktop).
- [ ] Conferir imagens, dimensões, compressão, lazy loading e layout stability.
- [ ] Confirmar carregamento 3D sob demanda e fallback.
- [ ] Inspecionar visualmente em desktop e celular.
- [ ] Revisar PR e obter autorização explícita para merge/publicação.
- [ ] Após merge autorizado, confirmar GitHub Pages em Settings → Pages com Source **GitHub Actions** e acompanhar o workflow de deploy.

## 6. Histórico e limites

- CI #483 passou em commit anterior.
- CI #488 identificou regressão no parsing do sitemap/base path; correção aplicada.
- CI #491 passou integralmente no HEAD atual, incluindo os 89 testes e ambos os builds.
- O check externo Vercel reporta `build-rate-limit`; não é falha da CI GitHub Actions nem impede por si só a publicação pelo Pages. A integração Vercel ainda pode ser desconectada pelo proprietário se quiser retirar esse check.
- Workflow `.github/workflows/deploy-github-pages.yml` publica somente `main`; dispatch manual em branch de trabalho é bloqueado.
- GitHub Pages estático é a primeira hospedagem planejada. OCI permanece uma etapa futura e separada.
- Nenhum Preview atualizado da Vercel foi confirmado; previews antigos não validam o HEAD atual.
- QA visual/manual e Lighthouse ainda não foram executados.
- PR #19 permanece Draft. Nenhum merge na `main` ou deploy foi realizado.

**Regra de liberação:** CI verde confirma integridade automatizada, não substitui QA visual/funcional. Manter `main` e produção intactas até revisão e autorização explícita.
