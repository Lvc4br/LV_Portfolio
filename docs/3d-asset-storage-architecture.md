# Armazenamento de assets 3D — arquitetura e estado real

Status em 29/11/2026: backend de catálogo, versionamento e upload GLB implementados na branch `feat/backend-foundation`. OCI e fluxo ponta a ponta ainda não foram provisionados/testados.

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
8. Envia ao storage, confirma o tamanho via HEAD e só então marca a versão como `ready`.
9. Em falha, tenta excluir o objeto enviado e mantém a versão fora de `ready`.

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

**Estado atual do código:** adapter aponta para um bucket OCI configurado por `OCI_STORAGE_BUCKET`. O upload grava nesse bucket e monta `file_url` a partir de `OCI_PUBLIC_BASE_URL`.

**Risco conhecido:** se esse bucket for configurado como `ObjectReadWithoutList`, qualquer objeto nele poderá ser baixado anonimamente por quem souber sua chave, inclusive uma versão ainda pendente. UUID reduz descoberta, mas não fornece autorização.

**Arquitetura de produção recomendada antes de abrir a leitura pública:**
- bucket privado de ingestão para uploads pendentes e arquivos em revisão;
- bucket de publicação separado, com leitura pública sem listagem ou CDN;
- operação de publicação explícita que copie/promova somente versão aprovada;
- banco só marca a versão como publicável/ativa depois da confirmação do objeto no destino público;
- rotina auditada para limpeza de objetos órfãos e versões antigas.

Essa promoção entre buckets ainda não está implementada. Até existir, não habilitar leitura pública no bucket de ingestão. O fluxo atual só deve ser usado em teste com bucket privado ou com arquivos cuja divulgação já esteja autorizada.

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
- Implementar e testar promoção privada → pública antes de tornar assets acessíveis anonimamente.
- Upload de `PlayDate.glb`, verificação de SHA-256 e tamanho.
- Teste HTTP Range/206 e carregamento pelo viewer Three.js.
- Teste de rollback de versão e limpeza auditada.
- Confirmar que visitante não acessa nenhuma rota administrativa.

## Runbook

O procedimento manual e não executado está em [oci-object-storage-runbook.md](./oci-object-storage-runbook.md). Ele não autoriza provisionamento: VM, bucket, Dynamic Group, policy IAM, CDN/DNS/TLS e deploy continuam pendentes.
