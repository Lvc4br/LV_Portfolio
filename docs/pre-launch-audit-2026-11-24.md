# Auditoria pré-publicação — 24/11/2026

## Estado do versionamento

- Repositório: `Lvc4br/LV_Portfolio`
- Branch de preparação: `fix/mobile-scroll-performance-ptbr`
- PR: [#19](https://github.com/Lvc4br/LV_Portfolio/pull/19), ainda em rascunho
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

- 11 projetos cadastrados e 11 entradas correspondentes no conteúdo pt-BR.
- As 14 rotas do sitemap responderam com HTTP 200 na produção.
- `robots.txt`, `sitemap.xml`, favicon, imagem Open Graph e PDF do currículo responderam com HTTP 200.
- Em `3070167`, a execução completa do CI terminou com lint, testes e build aprovados: 12 arquivos de teste e 63 testes.
- O build ainda informa um chunk Three.js de aproximadamente 743 kB sem compressão (188 kB gzip). O carregamento é dinâmico e só ocorre após ativação do visitante.

## Pendências antes de publicar

1. **CI do head atual:** os commits posteriores a `3070167` incluem correção de pointer capture, teste de cobertura pt-BR, Error Boundary e ajuste do workflow. A execução desses commits ainda precisa ser confirmada.
2. **Preview atualizada:** a última Preview READY é do commit `c97ea3f`, anterior às alterações finais. A Vercel bloqueou novas Previews pelo limite diário `api-deployments-free-per-day`.
3. **Dependências de desenvolvimento:** a auditoria do commit `3070167` apontou 5 vulnerabilidades (3 moderadas e 2 altas) em dependências de desenvolvimento. Os pacotes afetados são `eslint`, `@eslint/config-array`, `minimatch`, `vite` e `zod`. Os avisos incluem falhas de segurança no Vite 8.3.0–8.3.2 e no Zod abaixo de 4.6.6. A auditoria de dependências de produção apontou zero. Uma branch Dependabot contém atualizações para Vite/ESLint/minimatch, mas não resolve a versão vulnerável do Zod; não misturar essa branch divergente sem validação. Atualizar e repetir a auditoria antes de encerrar a preparação.
4. **SEO por rota:** a inspeção do HTML inicial de cinco rotas confirmou que todas recebem o mesmo título, descrição e canonical da Home. O componente atualiza os metadados no cliente, mas o HTML inicial não é específico por rota. Implementar pré-renderização por rota/SSR ou outra estratégia compatível antes de considerar SEO por página concluído.
5. **Teste visual real:** testar desktop e celular, incluindo rolagem antes/depois de ativar o 3D, navegação, galerias, tema claro/escuro e formulário. A checagem HTTP e os testes jsdom não substituem teste em navegador/aparelho real.
5. **Contato:** fazer um envio real controlado pelo formulário e confirmar recebimento no serviço Getform.
6. **Privacidade:** publicar uma política de privacidade clara para o formulário e a medição de analytics, informando dados coletados e finalidade.

## Melhorias recomendadas

- Gerar HTML pré-renderizado por rota (ou adotar SSR) para que título, descrição e canonical específicos estejam presentes no HTML inicial para mecanismos de busca e prévias sociais. A checagem do HTML inicial confirmou que atualmente todas as rotas recebem os metadados da Home; a atualização por rota acontece no cliente.
- Avaliar compressão/otimização adicional do chunk Three.js, mantendo o carregamento sob demanda.
- Ao adicionar os modelos GLB, validar tamanho, texturas, materiais, escala, centralização e fallback individual por projeto.
- Se um domínio próprio for adotado, atualizar canonical, sitemap, Open Graph, Twitter Card e `VITE_SITE_URL` em conjunto.

## Checklist de liberação

- [ ] CI aprovado no head final da branch.
- [ ] Preview READY gerada a partir exatamente do head final.
- [ ] Revisão visual e funcional em desktop e celular.
- [ ] Teste real do formulário e confirmação de recebimento.
- [ ] Revisão das vulnerabilidades de desenvolvimento.
- [ ] Revisão final do conteúdo e da política de privacidade.
- [ ] Aprovação explícita para merge do PR.
- [ ] Aprovação explícita para publicação em produção.

**Regra de segurança:** manter `main` e produção intactas até que as validações e as aprovações acima estejam concluídas.
