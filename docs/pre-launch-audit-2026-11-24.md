# Auditoria pré-publicação — 24/11/2026

## Estado do versionamento

- Repositório: `Lvc4br/LV_Portfolio`
- Branch de preparação: `fix/mobile-scroll-performance-ptbr`
- PR: [#19](https://github.com/Lvc4br/LV_Portfolio/pull/19), ainda em rascunho
- Head auditado: `3b6e70481b35b3a4252fc091ca3c7687b8dd9edf`
- Base preservada: `main` em `35c7c5d`
- Produção: deployment `dpl_7rCtnMHg3sf4vKxGFEgJkckPn2UP`, commit `35c7c5d`, status `READY`
- Nenhum merge ou novo deploy de produção foi realizado.

## Correções já versionadas na branch

- Adiada a inicialização do Three.js até a ativação explícita do visitante.
- Reduzidos antialiasing, pixel ratio e complexidade da geometria; renderização sob demanda e pausa fora da viewport.
- Tratamento de falha/perda de contexto WebGL com retorno ao modo seguro.
- Scroll vertical preservado na área 3D com `touch-action: pan-y`.
- Corrigida a liberação de pointer capture para só ocorrer quando a captura estiver ativa.
- Corrigido texto em inglês na introdução dos projetos selecionados.
- Adicionada cobertura automatizada para garantir título e descrição pt-BR em todos os 11 projetos.
- Adicionado Error Boundary para falhas de carregamento/renderização de rotas lazy.
- Ajustado o CI para validar também a branch de preparação, evitando depender apenas do evento de PR.

## Verificações concluídas

- **CI do head final aprovado:** execução [#45410762472](https://github.com/Lvc4br/LV_Portfolio/actions/runs/45410762472), no commit `3b6e704`, terminou com sucesso. Instalação, auditorias informativas, lint, testes e build foram concluídos. O build executou também o novo gerador de HTML pré-renderizado por rota.
- 11 projetos cadastrados e 11 entradas correspondentes no conteúdo pt-BR.
- As 14 rotas do sitemap responderam com HTTP 200 na produção.
- `robots.txt`, `sitemap.xml`, favicon, imagem Open Graph e PDF do currículo responderam com HTTP 200.
- Em `3070167`, a execução completa do CI terminou com lint, testes e build aprovados: 12 arquivos de teste e 63 testes.
- O build ainda informa um chunk Three.js de aproximadamente 743 kB sem compressão (188 kB gzip). O carregamento é dinâmico e só ocorre após ativação do visitante.

## Pendências antes de publicar

1. **Preview do head final:** não foi encontrada uma deployment Preview para `a97ff7d`. A última Preview READY conhecida é anterior às alterações finais. A Vercel já havia bloqueado novas Previews pelo limite diário `api-deployments-free-per-day`; verificar novamente quando a cota estiver disponível.
2. **Dependências de desenvolvimento:** a execução [#45410762472](https://github.com/Lvc4br/LV_Portfolio/actions/runs/45410762472) confirmou 5 vulnerabilidades de desenvolvimento: 3 moderadas e 2 altas; a auditoria de produção encontrou zero. Os pacotes afetados são `@eslint/config-array` (moderada), `eslint` (moderada), `minimatch` (moderada), `vite` (alta) e `zod` (alta). O workflow usa `|| true` nas auditorias, portanto registra os avisos sem reprovar o CI; sucesso do CI não significa ausência de vulnerabilidades. O PR Dependabot #16 atualiza Vite para `8.3.8`, ESLint para `10.15.0`, `@eslint/config-array` para `0.23.6` e Minimatch para `11.0.9`; o CI dessa branch confirmou que restou somente a vulnerabilidade alta de Zod `<4.6.6` (fix disponível). Não integrar o PR #16 diretamente: ele parte da `main` e seu conjunto de arquivos não contém as alterações de preparação do PR #19. Portar/gerar o lockfile atualizado sobre a branch de preparação e atualizar Zod para `>=4.6.6`, depois repetir `npm audit`.
3. **SEO por rota:** foi adicionado `scripts/prerender-routes.js`, executado após `vite build`. O script usa as rotas do sitemap e o conteúdo pt-BR dos projetos para gerar HTML estático com título, descrição, canonical e metadados sociais específicos. O CI do head `3b6e704` aprovou o build. Ainda falta validar por HTTP na Preview que a Vercel entrega os arquivos estáticos de cada rota em vez do fallback da SPA.
4. **Teste visual real:** testar desktop e celular, incluindo rolagem antes/depois de ativar o 3D, navegação, galerias, tema claro/escuro e formulário. A checagem HTTP e os testes jsdom não substituem teste em navegador/aparelho real.
5. **Contato:** fazer um envio real controlado pelo formulário e confirmar recebimento no serviço Getform.
6. **Privacidade:** publicar uma política de privacidade clara para o formulário e a medição de analytics, informando dados coletados e finalidade.

## Melhorias recomendadas

- Validar a entrega dos HTMLs pré-renderizados por rota na Preview e manter os metadados atualizados quando o conteúdo ou o domínio mudar.
- Avaliar compressão/otimização adicional do chunk Three.js, mantendo o carregamento sob demanda.
- Ao adicionar os modelos GLB, validar tamanho, texturas, materiais, escala, centralização e fallback individual por projeto.
- Se um domínio próprio for adotado, atualizar canonical, sitemap, Open Graph, Twitter Card e `VITE_SITE_URL` em conjunto.

## Checklist de liberação

- [ ] Dependências atualizadas e nova auditoria sem vulnerabilidades relevantes.
- [x] CI aprovado no head final da branch.
- [ ] Preview READY gerada a partir exatamente do head final.
- [ ] Confirmar por HTTP title, description, canonical e Open Graph específicos nas rotas pré-renderizadas.
- [ ] Revisão visual e funcional em desktop e celular.
- [ ] Teste real do formulário e confirmação de recebimento.
- [ ] Revisão final do conteúdo e da política de privacidade.
- [ ] Aprovação explícita para merge do PR.
- [ ] Aprovação explícita para publicação em produção.

**Regra de segurança:** manter `main` e produção intactas até que as validações e as aprovações acima estejam concluídas.
