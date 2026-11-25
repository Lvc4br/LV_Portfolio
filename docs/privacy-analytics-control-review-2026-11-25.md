# Revisão de privacidade e controle de analytics — 25/11/2026

## Verificação estática
- Revisados `src/lib/analytics.js`, `src/lib/nexo-tracker.js`, `src/lib/nexo-tracker.test.js`, `src/pages/Privacy.jsx`, `src/components/sections/Contact.jsx` e `src/App.jsx`.
- O rastreador Nexo verifica Do Not Track e a flag global `window.__nexoAnalyticsDisabled`, normaliza caminhos, envia eventos com `credentials: omit` e não serializa nome/email/conteúdo do formulário.
- Identificador de sessão é guardado em `sessionStorage`; o código também mede duração ativa de página.
- Aviso de privacidade explica o tratamento, fornecedores e limitações de retenção, mas não há, no momento, um controle de preferência de analytics visível e persistente para visitantes. O switch global existe no código, porém não foi identificado UI que o exponha.
- O aviso documenta Vercel Analytics e Nexo, mas suas configurações e retenção externa não foram confirmadas em ambiente de produção.

## Próxima correção sugerida
Implementar preferência de analytics (opt-out) acessível no aviso de privacidade, com persistência, e assegurar que a preferência seja consultada antes de inicializar o rastreador; avaliar também um modelo de opt-in se a análise legal/configuração exigir. Não afirmar conformidade LGPD sem análise jurídica/configuração real.

## Limitações
Esta é uma inspeção estática via arquivos do GitHub; não foram executados testes, build, navegação ou verificação de endpoint real.
