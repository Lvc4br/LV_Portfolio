# Auditoria pré-publicação — 24/11/2026 (atualizada)

## Estado do versionamento

- Repositório: `Lvc4br/LV_Portfolio`
- Branch de preparação: `fix/mobile-scroll-performance-ptbr`
- PR: [#19](https://github.com/Lvc4br/LV_Portfolio/pull/19), aberto e mantido em Draft para revisão final.
- Head validado: `52cd313b3ee4d398b107da9676457ac24eb5042e`
- Base preservada: `main` em `35c7c5df8994454012893b6b7498e25d6eaf8004`
- Comparação: 49 commits à frente, 0 atrás; GitHub informou `mergeable=true` e `mergeable_state=clean`.
- Produção: permanece no deployment anterior `dpl_7rCtnMHg3sf4vKxGFEgJkckPn2UP`, baseado na `main`.
- Preview do head atual: [READY](https://luca-toniolo-8hdj5hpeu-etec-estudantes.vercel.app), commit `52cd313`.
- Nenhum merge na `main` ou deploy de produção foi realizado.

## Correções versionadas na branch

- Adiada a inicialização do Three.js até a ativação explícita do visitante.
- Reduzidos antialiasing, pixel ratio e complexidade da geometria; renderização sob demanda e pausa fora da viewport.
- Tratamento de falha/perda de contexto WebGL com retorno ao modo seguro.
- Scroll vertical preservado na área 3D com `touch-action: pan-y`.
- Corrigida a liberação de pointer capture para só ocorrer quando a captura estiver ativa.
- Corrigido texto em inglês na introdução dos projetos selecionados.
- Adicionado Error Boundary para falhas de carregamento/renderização de rotas lazy.
- Adicionados quatro projetos com base no currículo: Nexo Analytics, Java Lab, SFI e Universal CI/CD.
- Criada a página `/curriculo`, acessível pelo menu, rodapé e contato, com opção de imprimir/salvar PDF pelo navegador.
- Criado pré-renderizador de metadados por rota e incluída a rota de currículo no sitemap.
- Atualizado o CI para exigir auditoria de dependências sem vulnerabilidades e validar lint, testes e build.

## Segurança e dependências

- Vite atualizado para `8.3.8`.
- ESLint atualizado para `10.15.0`.
- Lockfile atualizado para `@eslint/config-array 0.23.6`, `minimatch 11.0.9` e `zod 4.6.7`.
- `npm audit`: 0 vulnerabilidades (0 críticas, altas, moderadas ou baixas).
- `npm audit --omit=dev`: 0 vulnerabilidades.
- O workflow agora reprova se uma auditoria futura encontrar vulnerabilidades.

## Verificações automatizadas concluídas no head

- GitHub Actions [#45530858469](https://github.com/Lvc4br/LV_Portfolio/actions/runs/45530858469): sucesso no head `52cd313`.
- Instalação via `npm ci`: aprovada.
- Auditoria geral e auditoria de produção: 0 vulnerabilidades em ambas.
- Lint: aprovado.
- Testes: 13 arquivos e 65 testes aprovados.
- Build de produção: aprovado.
- Pré-renderização: 15 rotas geradas.
- Deployment Preview Vercel do mesmo head: READY.
- O build ainda informa um chunk Three.js de aproximadamente 743 kB sem compressão (188 kB gzip). O carregamento permanece dinâmico e só ocorre após ativação do visitante.

## Pendências para a revisão final antes de publicar

1. **Teste visual em aparelho real:** testar no celular e desktop a rolagem antes/depois de ativar o 3D, navegação, galerias, tema claro/escuro, formulário e impressão do currículo. Testes jsdom e build não substituem o teste em navegador real.
2. **Metadados por HTTP:** confirmar na Preview que cada rota entrega seu HTML pré-renderizado com title, description, canonical e Open Graph específicos, e não apenas o fallback da SPA.
3. **Formulário:** fazer um envio real controlado pelo formulário Getform e confirmar o recebimento. Não enviar mensagem de teste sem um destinatário/caixa de recebimento controlado.
4. **Privacidade:** antes de abrir o formulário ao público, publicar aviso de privacidade claro. O código envia nome, e-mail e mensagem ao Getform; o Vercel Analytics está integrado; o rastreador Nexo, quando configurado, registra caminho, evento, duração, identificador de sessão e perfil técnico de dispositivo/navegador/SO, respeitando Do Not Track. Confirmar os detalhes operacionais/retensão e disponibilizar um canal para solicitações LGPD.
5. **Revisão final do conteúdo:** confirmar que os estados dos projetos em desenvolvimento continuam corretos e que os links externos estão acessíveis.

## Melhorias recomendadas, não bloqueadoras

- Avaliar compressão/otimização adicional do chunk Three.js, sem remover o carregamento sob demanda.
- Ao adicionar modelos GLB, validar tamanho, texturas, materiais, escala, centralização e fallback individual por projeto.
- Se um domínio próprio for adotado, atualizar canonical, sitemap, Open Graph, Twitter Card e `VITE_SITE_URL` em conjunto.

## Checklist de liberação

- [x] Dependências atualizadas e auditorias sem vulnerabilidades.
- [x] CI aprovado no head atual.
- [x] Preview READY gerada a partir exatamente do head atual.
- [x] Branch atualizada com a `main`, sem conflito detectado.
- [ ] Teste visual e funcional em desktop e celular.
- [ ] Validar por HTTP os metadados das rotas na Preview.
- [ ] Teste real do formulário e confirmação de recebimento.
- [ ] Aviso de privacidade e canal para solicitações LGPD.
- [ ] Revisão final do conteúdo.
- [ ] Tornar o PR pronto para revisão e obter aprovação explícita para merge.
- [ ] Obter aprovação explícita para publicação em produção.

**Regra de segurança:** manter `main` e produção intactas até que as validações manuais e as aprovações acima estejam concluídas.
