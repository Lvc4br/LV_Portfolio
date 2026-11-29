# Armazenamento de assets 3D — arquitetura e estado real

Status em 29/11/2026: backend de catálogo, versionamento, ingestão privada e promoção explícita para bucket público implementados na branch `feat/backend-foundation`. OCI e fluxo ponta a ponta ainda não foram provisionados/testados.

## Decisões

- **Neon PostgreSQL** guarda metadados, catálogo, publicação e histórico de versões.
- **OCI Object Storage** guarda os binários. Nenhum GLB deve ser armazenado no PostgreSQL/JSONB.
- **FastAPI público** serve somente catálogo e contato. Não contém autenticação nem rotas administrativas.
- **FastAPI administrativo** é um serviço separado, ligado apenas a `127.0.0.1:8001` no host; acesso operacional por túnel SSH. Não deve ser encaminhado pelo Nginx público.
- **Redis** atende rate limiting/cache; não armazena assets.
- Não adicionar MongoDB neste estágio. JSONB atende às configurações variáveis do viewer.

## Modelo de catálogo e versões

- `model_assets` representa o item visível na vitrine.
- `model_asset_versions` guarda versões imutáveis, com número, chave de armazenamento, URL, formato, tamanho, SHA-256, estado e indicador de versão ativa.
- Uma restrição única parcial impede mais de uma versão ativa por modelo.
- Chaves de objetos são geradas pelo backend com UUID e nunca são aceitas do cliente.
- Uma versão nova não sobrescreve os bytes da versão anterior. O modelo aponta para a URL da versão ativa.
- A API pública lista somente modelos publicados e em estado `ready`.

## API atualmente implementada

### Pública — serviço `api` (porta local 8000)

- `GET /api/v1/models`
- `GET /api/v1/models/{asset_id}`
- `GET /api/v1/models/slug/{slug}`
- Rotas públicas de projetos e contato.

### Privada — serviço `admin-api` (porta local 8001)

- `POST /api/v1/admin/models` — cria metadados; ignora/impede metadados de arquivo controlados pelo cliente.
- `PUT /api/v1/admin/models/{asset_id}` — atualiza metadados.
- `GET /api/v1/admin/models/{asset_id}/versions` — lista histórico.
- `POST /api/v1/admin/models/{asset_id}/versions` — cria uma versão pendente.
- `PUT /api/v1/admin/models/{asset_id}/versions/{version_id}/upload` — recebe multipart pelo backend privado e envia ao Object Storage.
- `POST /api/v1/admin/models/{asset_id}/versions/{version_id}/activate` — ativa versão pronta.
- Login administrativo por Bearer token. Docs/OpenAPI administrativos desabilitados em produção.

Não existe sessão de upload pré-assinada nem upload direto do navegador. O upload passa pelo serviço privado. O fluxo administrativo não deve ser publicado no proxy público.

## Validação de GLB implementada

O endpoint de upload:
1. Lê o arquivo em blocos para arquivo temporário e calcula SHA-256.
2. Impõe limite configurável, padrão 100 MiB.
3. Confere magic bytes `glTF`, versão de container 2 e comprimento declarado.
4. Confere o chunk JSON obrigatório, alinhamento e limite de 8 MiB.
5. Valida o JSON glTF e `asset.version == "2.0"`.
6. Rejeita propriedades `uri` em qualquer profundidade do JSON, incluindo extensions, para impedir dependências externas.
7. Valida limites/alinhamento dos chunks, no máximo um BIN e o buffer embutido.
8. Envia exclusivamente ao bucket privado de ingestão e confirma o tamanho via HEAD; somente então marca a versão como `ready` (ainda privada).
9. Em falha, tenta excluir o objeto de ingestão e mantém a versão fora de `ready`.

O validador é uma barreira estrutural e não substitui validação semântica completa da especificação glTF nem análise antimalware. Arquivos de origem ainda devem ser revisados antes da publicação.

## Segurança e privilégios

- A role `portfolio_public` não recebe privilégios na tabela `model_asset_versions`.
- A migration `0006_model_asset_version_grants` concede SELECT/INSERT/UPDATE/DELETE e acesso à sequence somente a `portfolio_admin`, se essa role existir no banco.
- API pública e API administrativa usam conexões distintas.
- Runtime não deve acessar `alembic_version`.
- OCI usa Instance Principals na VM; não adicionar API keys ao repositório ou frontend.
- Upload tem rate limit, tamanho máximo e chaves imutáveis.
- Acesso público a assets não deve permitir listagem de bucket.

## Decisão de armazenamento para produção

**Estado atual do código:** o adapter OCI usa dois buckets distintos:
- `OCI_INGEST_BUCKET`: privado, recebe uploads pendentes e versões prontas ainda não aprovadas.
- `OCI_PUBLIC_BUCKET`: recebe somente versões aprovadas pela operação explícita de ativação.
- `OCI_PUBLIC_BASE_URL`: URL HTTPS do bucket público ou CDN.

O endpoint de upload não gera URL pública nem copia o arquivo para o bucket público. A versão fica `ready`, com `file_url` vazio, após upload privado e HEAD. Na ativação, o backend transmite o objeto do bucket privado ao público, confere o tamanho e faz leitura de retorno do objeto no bucket público para recalcular o SHA-256 dos bytes efetivamente armazenados; só então atualiza a versão ativa e o catálogo em uma transação. Se a cópia ou a verificação falhar, ou ocorrer erro antes de iniciar o commit do banco, tenta excluir o objeto público recém-criado. Depois que o commit começa, o resultado pode ser ambíguo em caso de queda de conexão; por segurança, o backend preserva o objeto e deixa eventual órfão para reconciliação, em vez de arriscar apagar bytes já referenciados pelo catálogo. A promoção usa uma chave UUID imutável e o bucket de destino precisa ser distinto do bucket de ingestão.

**Limite operacional importante:** a compensação de falha é best-effort. Uma indisponibilidade prolongada da OCI durante a limpeza pode deixar um objeto público órfão; monitoramento e rotina auditada de reconciliação/limpeza continuam necessários. A versão privada original permanece no bucket de ingestão. Versões que já foram aprovadas anteriormente permanecem públicas mesmo depois de deixarem de ser a versão ativa; isso é intencional para preservar histórico/rollback, e exige política de retenção futura.

A política IAM da VM deve permitir ler/escrever/excluir objetos no bucket privado e escrever/excluir no bucket público, sem conceder listagem pública. Não habilitar leitura pública no bucket de ingestão. O bucket público pode usar `ObjectReadWithoutList` apenas depois da validação real de IAM, URL e conteúdo autorizado.

## CORS e entrega

O OCI Object Storage nativo retorna cabeçalhos CORS fixos; não planejar uma allowlist customizada diretamente no bucket. Consultar os cabeçalhos reais do endpoint escolhido. Se o viewer precisar de cabeçalhos/origens diferentes, usar CDN/proxy controlado com CORS configurável.

Antes de produção, validar:
- GET 200 e HEAD com tamanho correto;
- requisição Range retorna 206 e Content-Range correto;
- Three.js carrega o GLB na origem real;
- nenhuma listagem pública;
- nenhuma escrita anônima;
- a origem pública não alcança a API administrativa.

CORS não é controle de acesso: não impede clientes fora do navegador de baixar um objeto público.

## Migrations

- `0001` a `0003`: aplicadas e validadas no Neon principal.
- `0004_model_asset_metadata`, `0005_model_asset_versions` e `0006_model_asset_version_grants`: presentes na branch e cobertas por CI SQLite/PostgreSQL.
- As migrations 0004–0006 **não foram aplicadas** ao Neon principal.
- A migration 0006 precisa ser aplicada depois da criação da tabela de versões e antes de usar o admin no Neon com essa tabela.

## Testes e critérios de aceite pendentes

- CI backend e integração PostgreSQL para a branch mais recente.
- Teste real de Instance Principals, upload, HEAD e delete na OCI.
- Teste ponta a ponta da promoção privada → pública com OCI real, incluindo falha/limpeza e permissões IAM.
- Upload de `PlayDate.glb`, verificação de SHA-256 e tamanho.
- Teste HTTP Range/206 e carregamento pelo viewer Three.js.
- Teste de rollback de versão e limpeza auditada.
- Confirmar que visitante não acessa nenhuma rota administrativa.

## Runbook

O procedimento manual e não executado está em [oci-object-storage-runbook.md](./oci-object-storage-runbook.md). Ele não autoriza provisionamento: VM, bucket, Dynamic Group, policy IAM, CDN/DNS/TLS e deploy continuam pendentes.
