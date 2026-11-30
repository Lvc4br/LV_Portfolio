# Integração do frontend com a API pública

## Configuração local e de hospedagem

O frontend usa a variável de build `VITE_API_BASE_URL`. Ela deve apontar para a origem HTTPS da API pública, sem barra final e sem o prefixo `/api/v1`.

Exemplo de variável no ambiente de build:

```dotenv
VITE_API_BASE_URL=https://api.seudominio.com
```

A URL acima é ilustrativa. Não a configure como valor real até existir um domínio/API implantado e testado. Para desenvolvimento local, pode-se usar `http://localhost:8000`.

Vite incorpora variáveis `VITE_*` no bundle público. Portanto, nunca coloque tokens, senhas, chaves OCI, URLs privadas com credenciais ou qualquer segredo nessa variável.

Se a variável estiver ausente ou vazia, a biblioteca 3D não faz requisição remota e continua usando o catálogo de demonstração e o IndexedDB.

## CORS no backend

A API pública lê `CORS_ORIGINS` como uma lista separada por vírgulas. Em produção, cada origem deve ser HTTPS e corresponder exatamente à origem do site, incluindo subdomínio e porta quando aplicável.

Exemplo ilustrativo no ambiente do backend:

```dotenv
CORS_ORIGINS=https://lucatoniolo.com,https://www.lucatoniolo.com
```

Não inclua caminhos como `/biblioteca-3d`, barras finais desnecessárias, curingas ou a origem administrativa. A API pública permite apenas os métodos GET e POST e os cabeçalhos Content-Type. A integração do catálogo usa GET sem credenciais.

CORS não substitui autenticação nem torna privados recursos servidos por uma URL pública. Não configure a API administrativa no frontend ou no proxy público.

## Contrato consumido pelo catálogo 3D

- Método: `GET`
- Caminho: `/api/v1/models`
- Resposta: array JSON de modelos publicados e com `processing_status = "ready"`
- Campos usados: `id`, `slug`, `name`, `description`, `category`, `file_url`, `thumbnail_url`, `format`, `tags`, `viewer_config`, `size_bytes`, `checksum_sha256`, `processing_status`, `published`.

O cliente só aceita formato GLB, estado `ready`, publicação explícita e URL HTTP(S). A URL do arquivo precisa permitir GET/HEAD e, quando necessário, Range requests para que o navegador consiga carregar o conteúdo. A origem de armazenamento também precisa responder com cabeçalhos CORS adequados para a origem do portfólio.

## Checklist antes de ativar em produção

1. Implantar a API pública em HTTPS e verificar `/health` e `/ready`.
2. Configurar `CORS_ORIGINS` com a origem exata do portfólio.
3. Configurar `VITE_API_BASE_URL` no ambiente de build do frontend e gerar um novo bundle.
4. Publicar um GLB aprovado no bucket público; nunca expor o bucket de ingestão.
5. Verificar GET 200, HEAD, tamanho e SHA-256 do arquivo publicado.
6. Verificar CORS e Range (206/Content-Range quando solicitado) no domínio de armazenamento/CDN.
7. Abrir a biblioteca 3D em navegador real e confirmar que o modelo aparece, carrega e pode ser orbitado.
8. Confirmar que nenhuma rota administrativa está acessível pela internet pública.

## Estado desta integração

O cliente de catálogo e o fallback local estão implementados no frontend. A variável de ambiente ainda não está configurada em produção, a API não foi implantada e a infraestrutura OCI ainda não foi provisionada. Portanto, o fluxo remoto ponta a ponta permanece pendente de implantação e validação real.
