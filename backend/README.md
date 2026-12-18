# Backend LV Portfolio

Backend FastAPI separado em dois processos: API pública da vitrine e API administrativa privada. O portfólio público não possui login, painel ou rotas administrativas. A API administrativa não deve ser publicada no DNS nem no proxy público.

## Arquitetura

- `api`: API pública, publicada somente em `127.0.0.1:8000`.
- `admin-api`: serviço administrativo separado, publicado somente em `127.0.0.1:8001`.
- `admin-ui`: painel estático privado servido por Nginx em `127.0.0.1:8082`; proxy interno para `admin-api`, sem DNS ou proxy público.
- `migrate`: serviço one-shot que executa Alembic antes das APIs e é o único consumidor de `MIGRATION_DATABASE_URL`.
- `redis`: rate limiting em rede interna, sem porta publicada.
- Nginx termina TLS e encaminha somente para `127.0.0.1:8000`. A rede `proxy_ingress` usa gateway fixo `172.30.0.1`; o Uvicorn da API pública só confia nesse proxy para interpretar `X-Forwarded-For`. O Nginx sobrescreve esse cabeçalho com `$remote_addr`, impedindo que o visitante injete um IP arbitrário.

Compose oficial: `backend/compose.yaml`. A imagem da API executa como usuário não privilegiado `app`; dependências de teste ficam em `requirements-dev.txt` e não são instaladas na imagem runtime. A configuração Compose antiga e duplicada foi removida para evitar execução acidental de uma arquitetura desatualizada.

## Neon — estado live verificado em 18/12/2026

- Projeto: `restless-pond-53230465`
- Database: `portfolio`
- Branch principal: `main` (`br-still-queen-b6c41rus`), estado `ready`; PostgreSQL 16.16, região São Paulo.
- Conexão SQL somente leitura confirmou `alembic_version = 0003_autoincrement_ids` em 18/12/2026.
- A branch auxiliar `portfolio-recovery-inspection` (`br-fancy-cloud-b6vepc08`) também está `ready`; sua existência não significa que migrations tenham sido aplicadas nela.
- Migrations `0004` a `0010` existem no repositório e passaram por validações isoladas de CI, mas **não estão aplicadas na branch principal**. Não executar `alembic upgrade head` no banco persistente sem backup restaurável, ensaio de recuperação, revisão de grants e aprovação explícita para o alvo e as versões.

A inspeção de metadados de 13/12 registrou estado arquivado/suspenso, mas essa informação foi superada pela verificação live de 18/12: a branch principal está pronta e a consulta SQL foi bem-sucedida. A revisão confirmada continua sendo `0003_autoincrement_ids`; as migrations `0004_model_asset_metadata` a `0010_project_catalog_content` permanecem pendentes no Neon principal.

Roles:
- `portfolio_public`: SELECT em `projects` e `model_assets`; INSERT em `contact_messages`; SELECT somente da coluna `id` de `contact_messages`; USAGE na sequence de contato.
- `portfolio_admin`: SELECT/INSERT/UPDATE/DELETE nas três tabelas de aplicação e USAGE nas sequences.
- `portfolio_owner`: reservada ao serviço de migrations.
- Nenhuma role de runtime tem privilégios na tabela `alembic_version`.

A role legada `portfolio_app` ainda existe com privilégios antigos. Não a use em novos serviços; aposente-a somente após confirmar que nenhum deploy legado depende dela. Detalhes em `docs/neon-roles-and-migrations.md`.

## Configuração local

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements-dev.txt
Copy-Item .env.example .env
```

Para desenvolvimento, configure `DATABASE_URL` com uma base local/role de desenvolvimento e mantenha `APP_ENV=development`. Gere hash Argon2 e JWT secret para testar a API privada. Em produção, use as três URLs dedicadas descritas abaixo; não use `portfolio_app`.

## Variáveis privadas de produção

Configure em `/opt/luca-portfolio-backend/.env` no servidor, com permissão `0600`. Nunca versionar nem copiar para o frontend.

- `APP_ENV=production`
- `PUBLIC_DATABASE_URL`: URL da role `portfolio_public` (pooler permitido).
- `ADMIN_DATABASE_URL`: URL da role `portfolio_admin` (pooler permitido).
- `MIGRATION_DATABASE_URL`: URL direta, sem `-pooler`, da role `portfolio_owner`.
- `ADMIN_USERNAME`: nome não padrão para a identidade administrativa.
- `ADMIN_PASSWORD_HASH`: hash Argon2, nunca senha em texto puro.
- `JWT_SECRET`: segredo aleatório único com pelo menos 32 caracteres.
- `JWT_EXPIRE_MINUTES=20`.
- `ADMIN_MFA_REQUIRED=true` (obrigatório em produção).
- `ADMIN_MFA_ENCRYPTION_KEY`: chave Fernet aleatória e exclusiva, independente do JWT secret.
- `ADMIN_MFA_RECOVERY_PEPPER`: segredo HMAC independente com pelo menos 32 caracteres.
- `CORS_ORIGINS=https://luca-toniolo.vercel.app` (ajustar somente para a origem pública real do frontend).
- `REDIS_PASSWORD`: segredo aleatório forte e exclusivo.

O Compose fornece Redis internamente e constrói `RATE_LIMIT_STORAGE_URI`. A API pública recebe apenas `PUBLIC_DATABASE_URL`, CORS e Redis; a API privada recebe `ADMIN_DATABASE_URL`, credenciais administrativas, secrets MFA e Redis. Os secrets MFA não são passados à API pública nem ao serviço `migrate`. A credencial proprietária só é passada ao serviço `migrate`, que não precisa de Redis.

Gerar segredos localmente em ambiente confiável. Nunca compartilhar credenciais em issues, commits, logs ou chat público. Se alguma credencial for exposta, rotacione-a no Neon/servidor.

## Execução com Docker Compose

```bash
cd /opt/luca-portfolio-backend
docker compose -f compose.yaml config --quiet

# Execute somente após confirmar backup, alvo e autorização para alterar o schema.
docker compose -f compose.yaml --profile migrations run --rm migrate

# Inicie explicitamente os serviços de runtime; o perfil de migrations não é iniciado por padrão.
docker compose -f compose.yaml up -d --build api admin-api admin-ui redis
docker compose -f compose.yaml ps
docker compose -f compose.yaml logs --tail=100 api admin-api
```

O serviço `migrate` pertence ao perfil opcional `migrations` e **não** é iniciado por `docker compose up` sem esse perfil. O comando explícito acima executa `alembic upgrade head`; portanto, altera o schema do banco configurado. Antes de executá-lo em qualquer ambiente persistente, confirme o banco/branch, backup recuperável, plano de rollback e autorização. Em produção, não execute migrations como parte de um deploy comum: siga o runbook Neon e obtenha aprovação explícita para as versões e o alvo.

O serviço de migration recebe `MIGRATION_MODE=true`, que desativa apenas as validações de CORS/Redis específicas das APIs; exige `MIGRATION_DATABASE_URL` direta e não usa o pooler. O processo de migration não instancia configurações nem recebe secrets da API administrativa. Nunca execute migrations com uma URL de runtime.

Health:
- `GET /health`: liveness.
- `GET /ready`: readiness com consulta ao banco.

Painel administrativo: `ssh -L 8082:127.0.0.1:8082 usuario@servidor`, depois acesse `http://127.0.0.1:8082` localmente. O painel exige usuário, senha e TOTP (ou código de recuperação). O token JWT permanece apenas em memória na aba; atualizar/fechar a página encerra a sessão local. O Nginx do painel encaminha `/api/` somente para `admin-api:8001` na rede Docker privada. Não crie DNS, proxy ou firewall público para 8082 ou 8001. O Nginx público continua encaminhando somente a API pública na porta 8000.

## Endpoints

API pública:
- GET `/api/v1/projects` e `/api/v1/projects/{slug}`
- GET `/api/v1/models`, `/api/v1/models/{id}` e `/api/v1/models/slug/{slug}`
- POST `/api/v1/contact`

API privada (somente via painel/túnel SSH; Bearer obrigatório nas operações administrativas):
- POST `/api/v1/admin/token` (senha + TOTP ou código de recuperação após ativação MFA)
- CRUD de projetos e modelos em `/api/v1/admin/*`\n- Versionamento privado de modelos: `GET/POST /api/v1/admin/models/{id}/versions`, `PUT /api/v1/admin/models/{id}/versions/{version_id}/upload` e `POST /api/v1/admin/models/{id}/versions/{version_id}/activate`
- Consulta e atualização de status de mensagens.
- Consulta privada e paginada do feed de auditoria em `GET /api/v1/admin/audit`, com filtros por tipo de evento e entidade; a resposta contém apenas metadados operacionais.
- Exclusão administrativa individual de mensagens mediante confirmação explícita; a operação registra evento de auditoria sem copiar nome, e-mail, assunto ou conteúdo para o log.
- A exclusão é manual e sob demanda. Não existe prazo de retenção automática definido ou job de expurgo; a política e o prazo precisam ser aprovados antes de automatização.

## Armazenamento de modelos 3D

Neon armazena metadados e histórico de versões; OCI Object Storage armazena os binários. As migrations `0004`–`0010` estão no repositório e passaram pelas validações isoladas de CI SQLite/PostgreSQL, mas ainda não foram aplicadas ao Neon principal. A validação automatizada não substitui backup recuperável, ensaio de restauração, revisão de privilégios e autorização explícita antes de qualquer execução no banco persistente.

O adapter OCI usa Instance Principals e UploadManager. O fluxo de upload administrativo está implementado:
1. Criar metadados em `POST /api/v1/admin/models` (estado inicial `pending`).
2. Criar versão em `POST /api/v1/admin/models/{asset_id}/versions`.
3. Enviar multipart em `PUT /api/v1/admin/models/{asset_id}/versions/{version_id}/upload`.
4. O backend valida cabeçalho GLB 2.0, chunk JSON e referências externas, aplica `MAX_MODEL_UPLOAD_BYTES`, calcula SHA-256, envia o arquivo e confirma tamanho via HEAD.
5. A versão permanece privada em estado `ready`, sem URL pública. Ao ativar por `POST /api/v1/admin/models/{asset_id}/versions/{version_id}/activate`, o backend promove o arquivo para o bucket público, verifica tamanho e SHA-256 e só então atualiza o catálogo.

O cliente não fornece `file_url`, `storage_key`, checksum, tamanho ou estado de processamento. GLB é o único formato aceito neste primeiro fluxo. Os testes automatizados usam armazenamento simulado; ainda falta teste ponta a ponta com OCI real e carregamento do GLB pelo Three.js.

Variáveis OCI privadas do serviço `admin-api`: `OCI_REGION`, `OCI_STORAGE_NAMESPACE`, `OCI_INGEST_BUCKET`, `OCI_PUBLIC_BUCKET`, `OCI_PUBLIC_BASE_URL` e `MAX_MODEL_UPLOAD_BYTES`. O bucket de ingestão deve permanecer privado. O bucket público deve ser distinto e pode usar leitura sem listagem apenas para conteúdo aprovado. Upload marca a versão como `ready` ainda privada; a ativação promove o objeto, valida tamanho e SHA-256 e só então publica a URL no catálogo. A autenticação usa Instance Principals; não configure API keys OCI. Consulte [a decisão de armazenamento](../docs/oci-object-storage-decision.md) e [a arquitetura de assets 3D](../docs/3d-asset-storage-architecture.md).

Nenhum bucket, Dynamic Group, IAM policy, CORS ou CDN foi provisionado. Nenhuma migration 0004–0010 foi aplicada ao Neon principal. A migration 0009 concede à role portfolio_admin somente SELECT/INSERT/UPDATE nas tabelas MFA e sequences necessárias, e revoga acesso de PUBLIC/portfolio_public.

## Testes

```bash
pytest -q
```

O Backend CI testa SQLite e PostgreSQL 16, migrations, API, Compose e build Docker.

## Deploy OCI

Workflow manual: `.github/workflows/deploy-oci-backend.yml`, environment `production`.

Pré-requisitos ainda a provisionar/verificar:
1. VM Ubuntu OCI, usuário SSH dedicado e Docker Engine + Compose.
2. Diretório `/opt/luca-portfolio-backend`, arquivo `.env` privado com as variáveis acima e permissão `0600`.
3. DNS do hostname da API apontando para a VM.
4. Nginx com TLS válido usando `deploy/oci/nginx-api.conf.example`, hostname e paths de certificado reais.
5. Firewall: SSH 22 restrito a IP administrativo; 80/443 conforme DNS/TLS; nunca expor 8000, 8001 ou 6379.
6. GitHub Environment `production` com proteção e secrets `OCI_SSH_HOST`, `OCI_SSH_USER`, `OCI_SSH_PRIVATE_KEY`, `OCI_KNOWN_HOSTS`.

O workflow valida pré-requisitos, envia somente `backend/` (exclui `.env`), executa Compose e verifica `/ready` nas duas APIs. `/health` permanece disponível como endpoint de liveness, mas não é consultado pelo workflow. Ele não cria VM, DNS, TLS, firewall, usuário ou arquivo de ambiente. Não executar até todos os pré-requisitos serem verificados.

Depois do deploy, testar HTTPS externamente, CORS, envio de contato e acesso administrativo exclusivamente por túnel SSH. `VITE_API_BASE_URL` já está configurada no deployment temporário da Vercel, mas a API ainda não foi validada como saudável porque falta Redis compartilhado em `RATE_LIMIT_STORAGE_URI`. O formulário pode aparecer habilitado; não usar para contatos reais até validar `/health`, `/ready` e a persistência no PostgreSQL. Não há fallback ativo para Getform.

## Segurança e limitações conhecidas

- Não publicar a API administrativa nem guardar login/token no frontend.
- Redis é privado e protegido por senha.
- Em produção, CORS deve conter somente origens HTTPS explícitas.
- A rede Docker `proxy_ingress` reserva `172.30.0.1` como gateway confiável do proxy; se a sub-rede for alterada no Compose, atualizar também `--forwarded-allow-ips` e validar o caminho Nginx → Docker.
- Rate limit: login administrativo 5/min e contato 3/h por IP.
- O consentimento registra timestamp UTC e versão do aviso; isso não substitui revisão jurídica e governança LGPD.
- Upload GLB implementado e coberto por testes simulados; validação OCI real, IAM e CORS ainda pendentes.
- Admin ainda usa uma identidade configurada por ambiente; gestão multiusuário e procedimento de rotação/recuperação de MFA continuam pendentes. MFA TOTP + recovery codes está implementada na branch; produção exige `ADMIN_MFA_REQUIRED=true`, provisionamento local em duas fases e revogação de sessões antigas na ativação. Ainda não provisionada no Neon/OCI.
- Antes de produção: configurar backup e testar restauração, monitoramento, rotação de segredos e smoke tests.


## Fluxo administrativo de upload GLB

O cadastro de um modelo cria apenas metadados em estado `pending`. O cliente não pode definir `file_url`, `storage_key`, checksum, tamanho ou estado de processamento. Esses valores são produzidos pelo servidor.

1. Criar modelo: `POST /api/v1/admin/models`.
2. Criar versão pendente: `POST /api/v1/admin/models/{asset_id}/versions` com `{"format":"glb"}`.
3. Enviar o arquivo: `PUT /api/v1/admin/models/{asset_id}/versions/{version_id}/upload`, multipart com campo `file`.
4. O servidor verifica assinatura e cabeçalho GLB 2.0, documento JSON interno, limite de tamanho, calcula SHA-256, envia para OCI e confere o tamanho via HEAD.
5. A versão passa para `ready` somente no bucket privado, sem URL pública.
6. Ativar: `POST /api/v1/admin/models/{asset_id}/versions/{version_id}/activate`; o backend promove para o bucket público, verifica tamanho e SHA-256 e só então publica a URL no catálogo.

Configuração privada no serviço `admin-api`:
- `OCI_REGION`
- `OCI_STORAGE_NAMESPACE`
- `OCI_INGEST_BUCKET` (privado, sem leitura anônima)
- `OCI_PUBLIC_BUCKET` (distinto, recebe apenas versões ativadas)
- `OCI_PUBLIC_BASE_URL` (URL HTTPS do bucket público ou CDN)
- `MAX_MODEL_UPLOAD_BYTES` (padrão 100 MiB)

A autenticação OCI usa Instance Principals na VM. Não configure API keys OCI no .env. Nunca habilite leitura pública no bucket de ingestão. O endpoint de upload é acessível somente pela API administrativa via túnel SSH. O limite de bytes é aplicado pelo backend; a API pública/Nginx não expõe essa rota.


### Rotação de códigos de recuperação MFA

Em uma sessão operacional confiável, com acesso ao banco administrativo e ao segredo MFA, gere um arquivo novo e exclusivo após fornecer um TOTP fresco:

```bash
python -m app.provision_mfa --rotate-recovery-codes /secure/path/admin-mfa-recovery-codes.json --totp-code 123456
```

A operação exige MFA já ativo, bloqueia a credencial durante a rotação, rejeita reutilização do mesmo passo TOTP, substitui todos os códigos antigos em uma única transação, revoga as sessões administrativas ativas e registra evento de auditoria sem incluir os códigos. O arquivo é criado sem sobrescrever destino existente e com permissão restrita. Se a transação falhar, o arquivo recém-criado é removido. A rotação não troca o segredo TOTP; perda do autenticador exige procedimento de recuperação operacional separado.


### Orçamento estrutural para uploads GLB

Além do limite de bytes (`MAX_MODEL_UPLOAD_BYTES`, padrão 100 MiB), o upload valida limites estruturais do JSON glTF antes de enviar o arquivo ao armazenamento. Os limites são configuráveis no ambiente privado da Admin API:

| Variável | Padrão |
| --- | ---: |
| `MAX_MODEL_NODES` | 5.000 |
| `MAX_MODEL_MESHES` | 500 |
| `MAX_MODEL_PRIMITIVES` | 2.000 |
| `MAX_MODEL_ACCESSORS` | 5.000 |
| `MAX_MODEL_ACCESSOR_ELEMENTS` | 50.000.000 |
| `MAX_MODEL_MATERIALS` | 1.000 |
| `MAX_MODEL_TEXTURES` | 512 |
| `MAX_MODEL_IMAGES` | 512 |
| `MAX_MODEL_BUFFER_VIEWS` | 10.000 |
| `MAX_MODEL_ANIMATIONS` | 250 |

Um limite estrutural excedido retorna HTTP 413; coleções malformadas continuam sendo rejeitadas como GLB inválido (HTTP 422). Valores de configuração ausentes usam os padrões acima; valores inválidos ou menores que 1 impedem o processamento com erro de configuração. Os padrões são um orçamento inicial de segurança, não uma certificação de compatibilidade com todo acervo artístico. Devem ser calibrados com modelos reais antes da ativação em produção. A validação ainda não decodifica imagens nem substitui inspeção/renderização isolada do conteúdo 3D.


### Validação de referências internas do GLB

A validação estrutural também verifica se cada `bufferView` referencia o buffer embutido permitido e se seu intervalo (`byteOffset + byteLength`) permanece dentro do `byteLength` lógico declarado. O `byteStride`, quando informado, deve respeitar o intervalo de 4 a 252 bytes e alinhamento de 4 bytes. Accessors são verificados quanto ao índice de `bufferView`, offset, contagem, tipo e componente. Referências inválidas são rejeitadas com HTTP 422 antes do armazenamento. Essa verificação é estrutural; não substitui um validador glTF completo nem a análise isolada/renderização do modelo.
