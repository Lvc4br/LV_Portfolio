# Controle de preferência Nexo — implementação

Implementado na branch `fix/mobile-scroll-performance-ptbr`:
- A página `/privacidade` exibe um controle para desativar/reativar o rastreamento Nexo.
- A preferência é persistida em localStorage (`portfolio-analytics-opt-out`).
- O tracker verifica a preferência antes do envio dos eventos.
- O tracker não cria identificador de sessão se o opt-out já estiver persistido no momento da inicialização.
- O controle altera a flag global para impedir novos eventos enquanto o rastreador atual está em execução.

## Limitações / validação pendente
- Alterar para reativar quando a instância já iniciou sem analytics requer recarregar a página, para re-inicializar o rastreador.
- Do Not Track segue respeitado; reativar preferência não sobrepõe DNT.
- Não foram executados lint, testes, build, browser QA ou revisão jurídica de LGPD. Trata-se de implementação estática via GitHub.
