# Auditoria de pré-publicação — continuação (25/11/2026)

## Escopo
Revisão estática adicional do código da branch `fix/mobile-scroll-performance-ptbr`, sem execução local, sem navegador e sem novo deploy. Não é certificação de runtime.

## Confirmações
- Formulário Getform: o proprietário confirmou que recebe mensagens; considerado operacional para a versão atual. Banco de dados próprio é melhoria futura.
- Contact usa validação HTML, limite de 280 caracteres, checkbox obrigatório de aviso de privacidade, estado de envio, feedback de erro/sucesso e POST para Getform. A confirmação do proprietário não equivale a teste técnico independente desta revisão.
- O CodePlayground usa iframe sandbox `allow-scripts` (sem `allow-same-origin`) e CSP que bloqueia conexões externas, formulários, objetos e base-uri. Static review only.
- ThreeJSViewer ativa sob demanda, reduz pixel ratio e usa observers para visibilidade e resize; há fallback em erro e controle de contexto perdido. Ainda precisa teste visual/device real.
- As galerias referenciam WebP nas páginas de projetos. Várias imagens PNG/JPG duplicadas parecem arquivos originais e podem ser candidatos a limpeza futura, mas não foram removidas sem confirmar referências.
- Sitemap lista home, áreas, 15 rotas de projeto, currículo e privacidade; robots permite rastreamento e declara sitemap.
- A branch atual não tem workflow run associado ao HEAD `7f13d0f4bdb50e9e211a008efe980c1fc30faf1a` no resultado consultado. Não há status CI atual confirmando validação.

## Pendências de release
1. CI atual: lint, testes, build, audit e prerender no HEAD final.
2. Preview Vercel no SHA final e HTTP/metadata check de todas as rotas.
3. QA manual desktop/mobile: scroll, navbar, anchors, filtros, galerias, impressão CV, 3D (ativação, fallback, fullscreen, drag, zoom, teclado), playground e tema.
4. Revisar privacidade e transparência do Nexo tracker: ele coleta page views, eventos, duração, sessão e informações de device/browser/OS; respeita Do Not Track, mas não implementa consentimento granular. Avaliar base legal, aviso e mecanismo de preferência antes da produção.
5. Revisar a configuração/retention do endpoint Nexo e provedores.
6. Revisar links externos, mídias e acessibilidade (keyboard, focus, screen-reader labels, contrast, reduced motion).
7. Conferir diff final, concluir PR e merge/publicação somente após autorização explícita.

## Não bloqueadores
- Banco de dados próprio para o formulário.
- Modelos GLB/glTF específicos em todos os projetos.
- Screenshots adicionais para projetos de software; podem ser melhoria editorial posterior, desde que conteúdo existente seja honesto.

## Estado
Nenhuma merge ou publicação de produção efetuada. Sem validação runtime nesta auditoria.
