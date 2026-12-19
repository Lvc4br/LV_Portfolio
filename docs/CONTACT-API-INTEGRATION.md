# Envio de contato pela API pública

## Contrato

Quando `VITE_API_BASE_URL` estiver configurada **e** `VITE_CONTACT_ENABLED=true`, o formulário envia `POST /api/v1/contact` em JSON com nome, e-mail, assunto, mensagem, honeypot, confirmação de ciência e versão do aviso de privacidade.

O cliente:
- aceita somente origem HTTPS fora de localhost;
- rejeita URLs com credenciais, caminho, query ou fragmento;
- valida nome, e-mail, mensagem mínima e consentimento antes da requisição;
- limita a espera a 8 segundos com AbortController;
- só apresenta sucesso após receber `{"status":"received"}`;
- não registra nome, e-mail ou conteúdo da mensagem em logs de analytics.

## Comportamento quando a API não está operacional

O formulário fica desabilitado por padrão. A variável `VITE_API_BASE_URL` apenas define a origem da API; ela não habilita o envio. O botão só é habilitado quando `VITE_CONTACT_ENABLED=true`, após validar `/health`, `/ready` (incluindo a estrutura do schema), CORS e persistência no PostgreSQL. Se a API estiver indisponível, o frontend informa a falha e não encaminha os dados a outro serviço.

**Não existe fallback para Getform nem envio automático a um terceiro provedor.** Isso evita compartilhamento inesperado e envios duplicados.

**Estado em 19/12/2026:** `VITE_API_BASE_URL` aponta para a origem de produção `https://luca-toniolo.vercel.app`; `VITE_CONTACT_ENABLED=true` foi habilitada após a aplicação das migrations `0004–0011` no Neon de produção, validação da API, conferência do schema e verificação das permissões da role `portfolio_public`. O formulário envia diretamente à API própria; não existe fallback para provedor terceirizado.

## Privacidade

O formulário solicita ciência do Aviso de Privacidade e envia a versão apresentada no momento do contato. O aviso público informa que os dados só serão recebidos e armazenados pelo backend próprio quando a API estiver operacional. Antes de habilitar o envio em produção, devem ser confirmados e documentados o provedor, a localização do banco, o prazo de retenção, o canal para exercício de direitos e a configuração de segurança.

## Estado operacional

O cliente está implementado e coberto por testes automatizados. O frontend e a função pública estão publicados na Vercel. O schema de produção está na revisão Alembic `0011_postgres_rate_limits`; a role `portfolio_public` tem permissão de INSERT em `contact_messages` e acesso ao rate limiting, sem acesso às tabelas administrativas. O teste HTTP de produção ainda deve confirmar o preflight CORS e a execução do envio sem registrar dados pessoais sintéticos.
