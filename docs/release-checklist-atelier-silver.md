# Checklist de liberação — Atelier Silver

Última revisão estática: 25/11/2026  
Branch: `fix/mobile-scroll-performance-ptbr` · PR #19

Este checklist diferencia correções feitas no código de verificações executadas. Não marcar runtime, build ou inspeção visual como concluídos sem evidência.

## Correções aplicadas nesta rodada
- [x] IndexedDB schema v2 inclui marcador persistente de catálogo inicializado; apagar todos os assets não repõe automaticamente o catálogo seed.
- [x] Importação GLB valida assinatura, versão 2.0, tamanho declarado, tabela completa de blocos, JSON parseável e `asset.version`; limite de 100 MB.
- [x] Importação JSON limita o arquivo a 5 MB e 1.000 documentos, valida JSON e cria IDs novos para evitar sobrescrita.
- [x] Catálogos importados são identificados como metadados sem binário; não exibem ação de download sem arquivo disponível.
- [x] URL temporária de download tem revogação adiada; cópia de metadados fornece feedback e trata indisponibilidade.
- [x] Preferência Nexo é segura durante prerender (sem acesso a localStorage no servidor) e persiste no navegador.
- [x] Página de currículo deixou de criar landmark `main` aninhado dentro do landmark principal da aplicação.
- [x] CI passa a executar também em PRs Draft e em eventos `synchronize`/edição.
- [x] Adicionados testes unitários para validação estrutural GLB, limites de importação e preferência de privacidade Nexo.

## 1. Integridade automatizada — ainda precisa de execução
- [x] `npm ci`, lint, testes, build e auditorias executados com sucesso na CI #483 (commit `d935a136f3b52784789634bc39c6b562a51f1436`).
- [ ] Reexecutar CI no HEAD atual após a correção do sitemap/base path.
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
- [x] Removido Vercel Web Analytics do bundle e das dependências do portfólio; Nexo permanece como integração externa opcional e independente.

## 5. SEO, performance e publicação
- [ ] Verificar title, description, canonical, Open Graph, robots e sitemap para todas as rotas.
- [ ] Verificar HTTP status e links quebrados.
- [ ] Rodar Lighthouse ou equivalente em Home e páginas representativas (mobile e desktop).
- [ ] Conferir imagens, dimensões, compressão, lazy loading e layout stability.
- [ ] Confirmar carregamento 3D sob demanda e fallback.
- [ ] Definir destino de preview sem depender da integração Vercel bloqueada; validar localmente ou via Pages após autorização de publicação.
- [ ] Inspecionar visualmente o site publicado/preview em desktop e celular.
- [ ] Revisar PR e obter autorização explícita para merge/publicação.

## Registro desta revisão
- CI GitHub Actions #483 no commit `d935a136f3b52784789634bc39c6b562a51f1436`: sucesso; lint, testes, build padrão, build Pages subpath e auditorias npm aprovados.
- CI #488 no SHA `a193d6ad5cef0b03a308980f69d69310902212c4`: lint e 89 testes passaram; build falhou porque a origem do sitemap passou a conter `/LV_Portfolio/`, e o pré-renderizador tratou o prefixo como parte da rota. Corrigidos o sitemap-fonte, robots.txt e a normalização do base path no pré-renderizador.
- HEAD posterior à correção: `359d7af77afde61cb41f2024b532c47e58adceaa`; nova CI ainda não apareceu na consulta.
- Vercel: status externo `build-rate-limit`; não é falha da CI GitHub Actions. Não há Preview atualizado confirmado para o HEAD.
- Nenhum Preview antigo deve ser tratado como validação do HEAD atual.
- Inspeção visual: não executada.
- Formulário: recebimento confirmado pelo proprietário; novo envio controlado não executado.
- Merge/publicação: não autorizados nesta etapa.

**Regra de liberação:** não inferir aprovação por ausência de erro. Manter `main` e produção intactas até CI, Preview, inspeção e autorização explícita.
