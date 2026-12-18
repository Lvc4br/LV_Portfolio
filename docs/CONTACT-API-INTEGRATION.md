# Envio de contato pela API pública

## Contrato

Quando `VITE_API_BASE_URL` estiver configurada no build público, o formulário envia `POST /api/v1/contact` em JSON com nome, e-mail, assunto, mensagem, honeypot, confirmação de ciência e versão do aviso de privacidade.

O cliente:
- aceita somente origem HTTPS fora de localhost;
- rejeita URLs com credenciais, caminho, query ou fragmento;
- valida nome, e-mail, mensagem mínima e consentimento antes da requisição;
- limita a espera a 8 segundos com AbortController;
- só apresenta sucesso após receber `{"status":"received"}`;
- não registra nome, e-mail ou conteúdo da mensagem em logs de analytics.

## Comportamento quando a API não está operacional

O formulário fica desabilitado quando `VITE_API_BASE_URL` não está configurada. Quando a variável está configurada, o botão permite tentar o envio; isso não garante que o backend esteja saudável. Se a API estiver indisponível, o frontend informa a falha e não encaminha os dados a outro serviço.

**Não existe fallback para Getform nem envio automático a um terceiro provedor.** Isso evita compartilhamento inesperado e envios duplicados.

**Estado em 18/12/2026:** `VITE_API_BASE_URL` está configurada no deployment temporário da Vercel, mas o runtime FastAPI ainda não foi validado e a inicialização de produção está bloqueada pela ausência de Redis compartilhado em `RATE_LIMIT_STORAGE_URI`. Portanto, o formulário pode aparecer habilitado, mas não deve ser tratado como funcional nem usado para contatos reais até validar `/health`, `/ready` e o POST com persistência.

## Privacidade

O formulário solicita ciência do Aviso de Privacidade e envia a versão apresentada no momento do contato. O aviso público informa que os dados só serão recebidos e armazenados pelo backend próprio quando a API estiver operacional. Antes de habilitar o envio em produção, devem ser confirmados e documentados o provedor, a localização do banco, o prazo de retenção, o canal para exercício de direitos e a configuração de segurança.

## Estado operacional

O cliente está implementado e coberto por testes automatizados. O frontend e a função pública têm deployment temporário na Vercel, mas o runtime FastAPI não está validado devido à ausência de Redis compartilhado (`RATE_LIMIT_STORAGE_URI`). A integração ponta a ponta e a persistência no PostgreSQL continuam pendentes.
