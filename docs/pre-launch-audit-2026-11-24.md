# Auditoria pré-publicação — 24/11/2026 (atualizada)

## Estado do versionamento

- Repositório: `Lvc4br/LV_Portfolio`
- Branch de preparação: `fix/mobile-scroll-performance-ptbr`
- PR: [#19](https://github.com/Lvc4br/LV_Portfolio/pull/19), aberto e mantido em Draft para revisão final.
- Head de código com aviso de privacidade: `8ef571aa7681082c4f4c58221ee4039898428bb7`.
- Base preservada: `main` em `35c7c5df8994454012893b6b7498e25d6eaf8004`.
- A comparação anterior com a main estava sem divergência de base e sem conflito; confirmar novamente no head final.
- Produção: permanece no deployment anterior `dpl_7rCtnMHg3sf4vKxGFEgJkckPn2UP`, baseado na `main`.
- Preview do head de código: [READY](https://luca-toniolo-r2luk7x1r-etec-estudantes.vercel.app), commit `8ef571a`.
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
- Criada a página `/privacidade`, com descrição dos dados tratados por Getform, Vercel Analytics e rastreador Nexo.
- O formulário agora exige confirmação de leitura do aviso de privacidade antes do envio.
- O aviso está ligado no rodapé e no formulário.
- Corrigido o sitemap para usar quebras de linha reais e incluir currículo e privacidade.
- O pré-renderizador gera metadados próprios para as rotas estáticas.
- Atualizado o CI para exigir auditoria de dependências sem vulnerabilidades e validar lint, testes e build.

## Segurança e dependências

- Vite atualizado para `8.3.8`.
- ESLint atualizado para `10.15.0`.
- Lockfile atualizado para `@eslint/config-array 0.23.6`, `minimatch 11.0.9` e `zod 4.6.7`.
- Auditoria geral e auditoria de produção: 0 vulnerabilidades no último head completamente validado.
- O workflow agora reprova se uma auditoria futura encontrar vulnerabilidades.

## Verificações automatizadas

- Head `52cd313`: GitHub Actions [#45530858469](https://github.com/Lvc4br/LV_Portfolio/actions/runs/45530858469) terminou com sucesso.
- Nesse head: `npm ci`, auditorias, lint, 13 arquivos de teste/65 testes e build passaram; 15 rotas foram pré-renderizadas.
- As alterações de privacidade e sitemap foram adicionadas depois. O CI do head `8ef571a` está aguardando execução final; não declarar esse head aprovado até a conclusão.
- Preview Vercel do head `8ef571a`: READY.
- O build ainda informa um chunk Three.js de aproximadamente 743 kB sem compressão (188 kB gzip). O carregamento permanece dinâmico e só ocorre após ativação do visitante.

## Pendências para a revisão final antes de publicar

1. **Teste visual em aparelho real:** testar no celular e desktop a rolagem antes/depois de ativar o 3D, navegação, galerias, tema claro/escuro, formulário e impressão do currículo. Testes jsdom e build não substituem o teste em navegador real.
2. **Metadados por HTTP:** confirmar na Preview que cada rota entrega seu HTML pré-renderizado com title, description, canonical e Open Graph específicos, e não apenas o fallback da SPA. A ferramenta de inspeção disponível não conseguiu abrir diretamente os domínios Preview.
3. **Formulário:** fazer um envio real controlado pelo formulário Getform e confirmar o recebimento. Não enviar mensagem de teste sem um destinatário/caixa de recebimento controlado.
4. **Privacidade:** o aviso foi adicionado, mas precisa de revisão do titular antes da publicação. Confirmar especialmente o prazo de retenção e a hospedagem do endpoint Nexo, pois isso depende da configuração do serviço de coleta e não pode ser inferido do código do front-end.
5. **Revisão final do conteúdo:** confirmar que os estados dos projetos em desenvolvimento continuam corretos e que os links externos estão acessíveis.

## Melhorias recomendadas, não bloqueadoras

- Avaliar compressão/otimização adicional do chunk Three.js, sem remover o carregamento sob demanda.
- Ao adicionar modelos GLB, validar tamanho, texturas, materiais, escala, centralização e fallback individual por projeto.
- Se um domínio próprio for adotado, atualizar canonical, sitemap, Open Graph, Twitter Card e `VITE_SITE_URL` em conjunto.

## Checklist de liberação

- [x] Dependências atualizadas e auditorias sem vulnerabilidades.
- [ ] CI aprovado no head final com aviso de privacidade.
- [x] Preview READY gerada para o head de código atual.
- [ ] Confirmar por HTTP os metadados das rotas na Preview.
- [ ] Teste visual e funcional em desktop e celular.
- [ ] Teste real do formulário e confirmação de recebimento.
- [ ] Revisão do aviso de privacidade e confirmação da retenção do Nexo.
- [ ] Revisão final do conteúdo.
- [ ] Tornar o PR pronto para revisão e obter aprovação explícita para merge.
- [ ] Obter aprovação explícita para publicação em produção.

**Regra de segurança:** manter `main` e produção intactas até que as validações manuais e as aprovações acima estejam concluídas.
