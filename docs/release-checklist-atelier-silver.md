# Checklist de liberação — Atelier Silver

Este documento é o gate final da branch `fix/mobile-scroll-performance-ptbr` / PR #19. Não marque itens como concluídos sem executar e registrar evidência.

## 1. Integridade automatizada (executar quando CI/ambiente estiver disponível)
- [ ] `npm ci`
- [ ] `npm run lint`
- [ ] `npm test`
- [ ] `npm run build`
- [ ] `npm audit` e `npm audit --omit=dev`; investigar vulnerabilidades antes de publicar.
- [ ] Confirmar que o pré-renderizador gera todas as rotas previstas e sitemap/canonical sem rotas ausentes ou duplicadas.
- [ ] Verificar os logs de build e console por warnings/error novos.

## 2. Revisão de conteúdo e mídia
- [ ] Conferir todas as páginas de projeto e os títulos/descrições em português.
- [ ] Confirmar que estados (concluído, em desenvolvimento, estudo, planejado) são precisos e coerentes entre cards, filtros e páginas.
- [ ] Confirmar links para repositórios e fontes externas.
- [ ] Acrescentar capturas reais dos projetos de software (Nexo Analytics, Java Lab e SFI) quando disponíveis; diagramas devem continuar rotulados como arquitetura, não como screenshot de produto.
- [ ] Revisar as galerias 3D e textos alternativos.
- [ ] Não publicar modelos interativos específicos como disponíveis até que GLB/glTF real e fallback estejam conectados e testados.

## 3. Desktop, mobile e acessibilidade
- [ ] Testar larguras 320, 360, 390, 768, 1024 e desktop largo; verificar overflow horizontal.
- [ ] Testar rolagem, navbar, âncoras, filtros, galerias, theme toggle, terminal, playground, viewer 3D, footer e páginas lazy.
- [ ] Confirmar teclado: tabulação, foco visível, ativação e escape/saída de fullscreen.
- [ ] Testar tema claro/escuro e contraste; verificar preferência do sistema e persistência.
- [ ] Testar `prefers-reduced-motion`.
- [ ] Testar leitor de tela ou auditoria de landmarks, títulos, labels e texto alternativo.
- [ ] Verificar falha de WebGL, rota lazy com erro e comportamento de fallback.

## 4. Formulário e privacidade
- [x] Formulário operacional: usuário confirmou que as mensagens são recebidas; não exigir reconstrução nesta versão. (Confirmação do usuário, não teste independente.)
- [ ] Se necessário na validação final, realizar envio de teste controlado para confirmar estados de erro/sucesso; o recebimento já foi confirmado pelo usuário.
- [ ] Revisar comportamento de validação, estado de sucesso, falha e aviso de privacidade na inspeção final.
- [ ] Revisar aviso de privacidade, retenção e configuração do rastreador Nexo/Getform/Analytics. Banco de dados próprio é melhoria futura, não bloqueio.
- [ ] Verificar que não há secrets ou dados pessoais no bundle, logs ou repositório.

## 5. SEO, performance e publicação
- [ ] Verificar title, description, canonical, Open Graph, robots, sitemap e URLs de todas as rotas.
- [ ] Verificar links quebrados e HTTP status.
- [ ] Rodar Lighthouse ou equivalente em Home e páginas representativas (mobile e desktop).
- [ ] Conferir imagens (dimensões, compressão, formatos, loading e layout stability).
- [ ] Confirmar chunk 3D dinâmico/on-demand e fallback.
- [ ] Validar uma Preview correspondente ao head final, não a um commit antigo.
- [ ] Revisar PR, CI, preview e checklist; obter autorização explícita para merge e publicação.

## Registro
- Head validado: preencher
- CI: preencher
- Preview: preencher
- Inspeção visual: preencher
- Formulário: funcionamento/recebimento confirmado pelo usuário; revisão de privacidade pendente
- Autorização de merge/publicação: pendente

**Regra:** não inferir aprovação por falta de erro; manter main e produção intactas até validação e autorização explícitas.
