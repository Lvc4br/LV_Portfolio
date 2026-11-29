# Armazenamento de assets 3D — decisão de arquitetura

Status: arquitetura parcialmente implementada. Backend e fluxo de upload GLB existem; bucket e recursos OCI ainda não foram provisionados.

## Objetivo

Permitir que o catálogo público carregue modelos GLB/GLTF e ativos associados sem armazenar binários no Neon e sem exigir novo build/deploy do frontend a cada publicação.

## Decisão

- **Neon PostgreSQL** continua como fonte de verdade dos metadados, relacionamentos, publicação e versões.
- **OCI Object Storage** armazena os binários: GLB/GLTF, texturas, thumbnails, imagens e vídeos.
- **FastAPI** autentica operações administrativas, valida metadados e coordena upload/publicação/exclusão.
- **Redis** permanece dedicado a rate limiting/cache; não é armazenamento permanente de assets.
- Não adicionar MongoDB agora. JSONB pode guardar configurações variáveis do viewer sem criar outro banco.

## Organização do bucket

Bucket privado por padrão durante a fase de ingestão. Chaves de objeto imutáveis e versionadas:

```text
models/{asset-slug}/{version-id}/model.glb
models/{asset-slug}/{version-id}/thumbnail.webp
models/{asset-slug}/{version-id}/textures/{filename}
projects/{project-slug}/gallery/{filename}
media/{project-slug}/{filename}
```

Não usar nomes enviados pelo usuário como caminho diretamente. Gerar chaves no backend, normalizar nomes e impedir traversal. O bucket não deve permitir listagem pública.

### Acesso de leitura

Para a vitrine, avaliar duas opções antes da produção:
1. Bucket com leitura pública de objetos, sem listagem, com domínio/CDN à frente.
2. Bucket privado com URLs de leitura temporárias emitidas pelo backend.

Decisão atual: bucket dedicado com leitura pública de objetos sem listagem, escrita privada somente pelo backend administrativo via Instance Principals. Não usar PAR para leitura normal do catálogo. **Limitação conhecida:** ao tornar o bucket público, qualquer objeto nele pode ser baixado anonimamente se a object key for conhecida, inclusive uma versão ainda pendente; a key UUID reduz descoberta, mas não é autorização. Até implementar bucket privado de ingestão + cópia/publicação para bucket público, só enviar conteúdo já aprovado para divulgação. Essa configuração ainda precisa ser provisionada e validada na OCI.

### Upload

Fluxo administrativo implementado (GLB inicial):
1. Admin autentica na API privada via túnel SSH.
2. Solicita uma sessão de upload para um asset e uma versão.
3. Backend valida extensão, MIME, tamanho máximo configurado, slug e permissões; cria registro `pending`.
4. Backend gera autorização temporária de escrita para uma chave aleatória específica (ou recebe o arquivo por streaming, conforme limites do SDK/infra).
5. Cliente envia o arquivo diretamente ao Object Storage.
6. Backend confirma existência, tamanho e checksum; opcionalmente executa validação GLB/GLTF.
7. Asset/version passa a `ready`; só então pode ser publicado.
8. Publicação atualiza o catálogo. O frontend recebe metadados e URL de leitura, carregando o modelo sob demanda.

Nunca enviar credenciais OCI ao navegador. Nunca aceitar URL arbitrária de arquivo como substituto da validação do upload.

## Modelo de dados proposto

Preservar `model_assets` como entidade de catálogo e evoluí-la com migrations aditivas. Campos sugeridos:

- `slug` único e estável;
- `description`, `category`, `tags`;
- `format` limitado a `glb`/`gltf`;
- `storage_provider`, `bucket_name` (se necessário), `object_key`;
- `mime_type`, `size_bytes`, `checksum_sha256`;
- `thumbnail_object_key` ou URL derivada;
- `published`, `processing_status` (`pending`, `ready`, `failed`, `archived`);
- `viewer_config` JSONB para câmera, ambiente, rotação, controles e animações;
- timestamps de criação/atualização.

Para versões, preferir tabela separada `model_asset_versions` ligada a `model_assets`, com versão, chave imutável, checksum, tamanho, status e data. Isso permite rollback sem sobrescrever o arquivo anterior.

Não armazenar binário GLB em coluna BYTEA nem Base64 em JSONB.

## API proposta

Privada (admin, nunca publicada no proxy público):
- `POST /api/v1/admin/models` — criar metadados em estado pending.
- `POST /api/v1/admin/models/{id}/versions` — criar versão e iniciar upload.
- `POST /api/v1/admin/models/{id}/versions/{version_id}/complete` — confirmar upload e validar objeto.
- `POST /api/v1/admin/models/{id}/publish` — publicar somente versão ready.
- `POST /api/v1/admin/models/{id}/unpublish` — retirar da vitrine.
- `DELETE /api/v1/admin/models/{id}/versions/{version_id}` — excluir versão não publicada, respeitando retenção.

Pública:
- `GET /api/v1/models` — listar apenas publicados, com versão ativa e configuração do viewer.
- `GET /api/v1/models/{slug}` — detalhe público.
- A resposta deve conter URL de leitura válida ou URL estável de CDN, nunca chave de credencial.

## Segurança e operação

- Bucket sem acesso de escrita público.
- Credenciais OCI somente no ambiente privado do serviço que precisa delas.
- Upload limitado por tamanho, formato e MIME; validar assinatura/magic bytes, não confiar apenas no Content-Type.
- Checksum SHA-256 e chave imutável por versão.
- Limites de taxa e auditoria para operações administrativas.
- Não publicar arquivos pendentes ou falhos.
- Exclusão lógica/arquivamento primeiro; remoção física após política de retenção.
- Não permitir SSRF por URL remota fornecida pelo admin.
- Definir CORS do bucket apenas para as origens necessárias se houver upload direto do navegador.
- Definir limites reais de tamanho e custo após conhecer o volume dos modelos e a região OCI.

## Critérios de aceite

- Upload de um GLB de teste pelo fluxo autenticado.
- Arquivo não pode ser enviado por visitante anônimo.
- A API pública não revela credenciais nem permite listar objetos privados.
- Modelo só aparece depois de validado e publicado.
- Three.js carrega o GLB a partir do Object Storage.
- Nova versão não quebra a versão atualmente publicada.
- Despublicar remove o modelo do catálogo sem apagar imediatamente o arquivo.
- Testes de autorização, tamanho, MIME, checksum, estado e falhas de upload.
- Nenhum segredo ou binário de produção versionado no Git.

## Dependências antes da validação de produção

- Provisionar VM OCI e confirmar região/compartimento.
- Decidir bucket e política de leitura (temporária privada ou leitura pública sem listagem/CDN).
- Criar usuário/grupo/policy OCI de privilégio mínimo.
- Guardar configuração/credenciais OCI no `.env` privado do serviço administrativo.
- Definir limite inicial de upload após medir os modelos reais.


## Estado real em 29/11/2026

- Adapter OCI, fluxo multipart GLB e testes com armazenamento simulado implementados na branch `feat/backend-foundation`.
- CI Backend e integração PostgreSQL aprovadas no commit `6259295b`; após novas alterações de serialização de upload e testes, a CI precisa ser executada novamente.
- Nenhum bucket, Dynamic Group, IAM policy, CORS, CDN ou VM foi provisionado.
- Migrations 0004/0005 ainda não foram aplicadas ao Neon principal.
- Falta o teste ponta a ponta com OCI real e o carregamento do PlayDate.glb na vitrine Three.js.
