# Auditoria de pré-lançamento — Atelier Silver

Auditoria estática realizada via leitura dos arquivos da branch `fix/mobile-scroll-performance-ptbr` em 25/11/2026. Não substitui execução de testes, build ou inspeção no navegador.

## Confirmado por leitura
- Scripts disponíveis: `npm run lint`, `npm test`, `npm run build`; build inclui pré-renderização a partir do sitemap.
- Sitemap possui rotas de home, projetos, currículo e privacidade. O script de prerender falha explicitamente se metadata ou conteúdo localizado de uma rota não existir.
- CI configurado para instalar, auditar dependências, lint, testes e build. PR em draft é excluído pelo `if`; pushes na branch de trabalho são configurados para disparar CI.
- Contact envia os campos do formulário para Getform via HTTPS, exige checkbox de aviso de privacidade, apresenta feedback e rastreia o evento de envio. O usuário confirmou que o formulário funciona e que recebe as mensagens; esta confirmação não substitui teste técnico independente.
- Tracker Nexo coleta evento, path normalizado, session_id de sessionStorage, tipo de dispositivo, browser e OS; respeita Do Not Track. Não é um consentimento granular de analytics: DNT é a única preferência automática identificada na implementação. Revisar base legal, transparência e política antes de produção.
- Viewer Three.js inicializa sob demanda e usa DPR limitado; fallback de erro de WebGL está presente. Não há validação visual em navegador nesta auditoria.
- Playground usa iframe sandbox; revisão automatizada ainda não executada.

## Pendências / riscos que exigem validação
1. **Analytics e privacidade:** avaliar se a coleta deve ser opt-in ou se precisa de controle de consentimento, revisar política e endpoint/siteId configurados. Confirmar com teste em produção controlada quais dados realmente chegam.
2. **Formulário:** recebimento e funcionamento confirmados pelo usuário. Revisar spam/rate limit, retenção e política do Getform; envio de teste adicional é opcional na validação. Banco de dados próprio é melhoria futura, não bloqueio para publicação.
3. **Imagens:** faltam capturas reais de software em alguns estudos; usar diagramas de arquitetura como evidência conceitual, não screenshot.
4. **Modelos 3D:** modelos GLB/glTF de projetos específicos e revisão mobile ainda faltam.
5. **QA:** executar testes, lint, build, auditoria npm, Lighthouse, links, responsive, teclado, leitor de tela, contraste, reduced motion, fallback WebGL, rotas pré-renderizadas.
6. **Preview:** confirmar preview da SHA final e revisar visualmente desktop/mobile; preview antiga não é evidência do head atual.

## Decisão
Não considerar pronto para produção até os itens acima serem validados. Manter main e produção sem alteração até autorização explícita.
