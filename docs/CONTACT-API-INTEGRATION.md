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

## Comportamento enquanto a API não estiver publicada

O formulário fica desabilitado quando `VITE_API_BASE_URL` não está configurada. A interface informa que o serviço ainda não está conectado ao banco de dados e orienta a iniciar contato pelo LinkedIn.

**Não existe fallback para Getform nem envio automático a outro provedor.** Se a API estiver configurada e falhar, a interface informa o erro e não encaminha os dados a um segundo serviço. Isso evita compartilhamento inesperado e envios duplicados.

## Privacidade

O formulário solicita ciência do Aviso de Privacidade e envia a versão apresentada no momento do contato. O aviso público informa que os dados só serão recebidos e armazenados pelo backend próprio quando a API estiver operacional. Antes de habilitar o envio em produção, devem ser confirmados e documentados o provedor, a localização do banco, o prazo de retenção, o canal para exercício de direitos e a configuração de segurança.

## Estado operacional

O cliente está implementado e coberto por testes automatizados. O backend FastAPI ainda não está implantado em produção e `VITE_API_BASE_URL` não está configurada no bundle público. Portanto, o formulário permanece intencionalmente desabilitado; a integração ponta a ponta depende da implantação e validação da API e do banco de dados.
