# Integração do frontend com a API pública

## Configuração local e de hospedagem

O frontend usa a variável de build `VITE_API_BASE_URL`. Ela deve apontar para a origem HTTPS da API pública, sem barra final e sem o prefixo `/api/v1`.

Para desenvolvimento local:

```dotenv
VITE_API_BASE_URL=http://localhost:8000
```

No deployment temporário da Vercel, a variável está configurada para a própria origem pública do deployment. O bundle também recebe o rótulo `AMBIENTE TEMPORÁRIO · VERCEL`. Essa configuração permite preparar a integração no frontend, mas não comprova que a API esteja respondendo.

Vite incorpora variáveis `VITE_*` no bundle público. Portanto, nunca coloque tokens, senhas, chaves OCI, URLs privadas com credenciais ou qualquer segredo nessa variável.

Se a variável estiver ausente ou vazia, a biblioteca 3D não faz requisição remota e continua usando o catálogo de demonstração e o IndexedDB.

## CORS no backend

A API pública lê `CORS_ORIGINS` como uma lista separada por vírgulas. Em produção, cada origem deve ser HTTPS e corresponder exatamente à origem do site, incluindo subdomínio e porta quando aplicável.

As origens do domínio oficial e do domínio temporário da Vercel estão cadastradas no ambiente de produção. Revise essa lista ao trocar o domínio e remova origens temporárias quando o ambiente definitivo estiver pronto.

Não inclua caminhos como `/biblioteca-3d`, barras finais desnecessárias, curingas ou a origem administrativa. A API pública permite apenas os métodos GET e POST e os cabeçalhos Content-Type. A integração do catálogo usa GET sem credenciais.

CORS não substitui autenticação nem torna privados recursos servidos por uma URL pública. Não configure a API administrativa no frontend ou no proxy público.

## Contrato consumido pelo catálogo 3D

- Método: `GET`
- Caminho: `/api/v1/models`
- Resposta: array JSON de modelos publicados e com `processing_status = "ready"`
- Campos usados: `id`, `slug`, `name`, `description`, `category`, `file_url`, `thumbnail_url`, `format`, `tags`, `viewer_config`, `size_bytes`, `checksum_sha256`, `processing_status`, `published`.

O cliente só aceita formato GLB, estado `ready`, publicação explícita e URL HTTP(S). A URL do arquivo precisa permitir GET/HEAD e, quando necessário, Range requests para que o navegador consiga carregar o conteúdo. A origem de armazenamento também precisa responder com cabeçalhos CORS adequados para a origem do portfólio.

## Checklist antes de ativar em produção

1. Mesclar e validar a implementação PostgreSQL da PR #277; depois preparar backup/restore e obter aprovação específica antes de aplicar a migration `0011_postgres_rate_limits` no Neon principal.
2. Verificar o startup da API e os endpoints `/health` e `/ready` no deployment.
3. Confirmar conexão com PostgreSQL e operações de leitura sem executar migrations pendentes sem backup restaurável e aprovação.
4. Configurar `CORS_ORIGINS` com as origens exatas do site e remover domínios temporários quando apropriado.
5. Configurar `VITE_API_BASE_URL` no ambiente de build do frontend e gerar um novo bundle.
6. Publicar um GLB aprovado no bucket público; nunca expor o bucket de ingestão.
7. Verificar GET 200, HEAD, tamanho e SHA-256 do arquivo publicado.
8. Verificar CORS e Range (206/Content-Range quando solicitado) no domínio de armazenamento/CDN.
9. Abrir a biblioteca 3D em navegador real e confirmar que o modelo aparece, carrega e pode ser orbitado.
10. Confirmar que nenhuma rota administrativa está acessível pela internet pública.

## Estado desta integração — 18/12/2026

- **Frontend/Vercel:** variáveis de produção para a origem da API e rótulo de ambiente temporário cadastradas; deployment de frontend concluído.
- **Backend/API:** o código FastAPI e o entrypoint público existem no repositório, mas o runtime ainda não foi validado como saudável.
- **Bloqueio de runtime:** a validação antiga que exigia Redis está sendo removida pela PR #277. A nova implementação depende da tabela PostgreSQL `rate_limit_buckets` (migration 0011), ainda não aplicada no Neon principal. As rotas aninhadas `/api/v1/*` também precisavam de rewrites explícitos para a função; a correção está na PR #271. Não usar armazenamento em memória como substituto.
- **PostgreSQL:** `DATABASE_URL` está cadastrada no ambiente; migrations 0004–0010 continuam pendentes. Não executar sem backup restaurável, preflight e aprovação explícita.
- **Dashboard administrativo:** não está liberado no deployment público. A configuração independente de autenticação e MFA permanece pendente.
- **Validação ponta a ponta:** pendente. O status READY do deployment comprova a conclusão do build/deployment, não a saúde da API, a conectividade com o banco nem o envio do formulário.

O ambiente atual deve ser tratado como **temporário e não validado para uso real** até concluir os itens acima.
