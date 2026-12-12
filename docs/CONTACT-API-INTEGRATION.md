# Envio de contato pela API pública

## Contrato

Com `VITE_API_BASE_URL` configurada, o formulário envia `POST /api/v1/contact` usando JSON com nome, e-mail, assunto, mensagem, honeypot, confirmação de ciência e versão do aviso de privacidade.

O cliente:
- aceita somente origem HTTPS fora de localhost;
- rejeita URLs com credenciais, caminho, query ou fragmento;
- valida nome, e-mail, mensagem mínima e consentimento antes da requisição;
- limita a espera a 8 segundos com AbortController;
- só apresenta sucesso após receber `{"status":"received"}`;
- não registra nome, e-mail ou conteúdo da mensagem em logs de analytics.

## Fallback e privacidade

Se a origem da API não estiver configurada, o formulário mantém o Getform como canal existente. Se a API estiver configurada mas falhar, o formulário informa erro e **não** envia automaticamente a mesma mensagem a um segundo provedor. Isso evita encaminhar dados pessoais a outro destinatário sem transparência ou criar envios duplicados.

O aviso de privacidade deve continuar descrevendo ambos os caminhos e ser revisado antes de alterar provedor, retenção ou localização do armazenamento.

## Estado operacional

O cliente está preparado e testado, mas o backend FastAPI ainda não está implantado em produção. O envio pela API só será utilizado quando uma origem pública HTTPS for configurada; até lá, o canal Getform permanece ativo.
