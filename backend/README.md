# Backend LV Portfolio

Backend FastAPI separado em dois processos: API pública da vitrine e API administrativa privada. O portfólio público não possui login, painel ou rotas administrativas. A API administrativa não deve ser publicada no DNS nem no proxy público.

## Arquitetura

- `api`: API pública, publicada somente em `127.0.0.1:8000`.
- `admin-api`: serviço administrativo separado, publicado somente em `127.0.0.1:8001`; acesso operacional via túnel SSH.
- `migrate`: serviço one-shot que executa Alembic antes das APIs e é o único consumidor de `MIGRATION_DATABASE_URL`.
- `redis`: rate limiting em rede interna, sem porta publicada.
- Nginx termina TLS e encaminha somente para `127.0.0.1:8000`. A rede `proxy_ingress` usa gateway fixo `172.30.0.1`; o Uvicorn da API pública só confia nesse proxy para interpretar `X-Forwarded-For`. O Nginx sobrescreve esse cabeçalho com `$remote_addr`, impedindo que o visitante injete um IP arbitrário.

Compose oficial: `backend/compose.yaml`. A configuração Compose antiga e duplicada foi removida para evitar execução acidental de uma arquitetura desatualizada.

## Neon — estado confirmado

- Projeto: `restless-pond-53230465`
- Database: `portfolio`
- Branch: `main` (`br-still-queen-b6c41rus`)
- Região: São Paulo; PostgreSQL 16
- Alembic aplicado no Neon: `0003_autoincrement_ids`; migration `0004_model_asset_metadata` adicionada ao código e pendente de aplicação no Neon

Migrations aplicadas: `0001_initial`, `0002_contact_consent`, `0003_autoincrement_ids`.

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
pip install -r requirements.txt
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
- `CORS_ORIGINS=https://luca-toniolo.vercel.app` (ajustar somente para a origem pública real do frontend).
- `REDIS_PASSWORD`: segredo aleatório forte e exclusivo.

O Compose fornece Redis internamente e constrói `RATE_LIMIT_STORAGE_URI`. A API pública recebe apenas `PUBLIC_DATABASE_URL`, CORS e Redis; a API privada recebe `ADMIN_DATABASE_URL`, credenciais administrativas e Redis. A credencial proprietária só é passada ao serviço `migrate`, que não precisa de Redis.

Gerar segredos localmente em ambiente confiável. Nunca compartilhar credenciais em issues, commits, logs ou chat público. Se alguma credencial for exposta, rotacione-a no Neon/servidor.

## Execução com Docker Compose

```bash
cd /opt/luca-portfolio-backend
docker compose -f compose.yaml config --quiet
docker compose -f compose.yaml up -d --build
docker compose -f compose.yaml ps
docker compose -f compose.yaml logs --tail=100 migrate api admin-api
```

O serviço `migrate` precisa terminar com sucesso antes das APIs iniciarem. Alembic usa `MIGRATION_DATABASE_URL` direta e não o pooler. Não execute migrations manualmente com URL de runtime.

Health:
- `GET /health`: liveness.
- `GET /ready`: readiness com consulta ao banco.

Acesso administrativo: `ssh -L 8001:127.0.0.1:8001 usuario@servidor`, depois acesse `http://127.0.0.1:8001` localmente. Não crie DNS/proxy/firewall público para 8001.

## Endpoints

API pública:
- GET `/api/v1/projects` e `/api/v1/projects/{slug}`
- GET `/api/v1/models`, `/api/v1/models/{id}` e `/api/v1/models/slug/{slug}`
- POST `/api/v1/contact`

API privada (somente túnel SSH; Bearer obrigatório nas operações administrativas):
- POST `/api/v1/admin/token`
- CRUD de projetos e modelos em `/api/v1/admin/*`\n- Versionamento privado de modelos: `GET/POST /api/v1/admin/models/{id}/versions` e `POST /api/v1/admin/models/{id}/versions/{version_id}/activate`
- Consulta e atualização de status de mensagens.

## Armazenamento de modelos 3D

O catálogo guarda metadados do modelo, slug, descrição, categoria, tags, configuração flexível JSON/JSONB do viewer, tamanho, checksum e estado de processamento. As migrations `0004_model_asset_metadata` e `0005_model_asset_versions` estão no branch. As migrations `0004` e `0005` passaram pela CI (SQLite e PostgreSQL), mas nenhuma foi aplicada ao Neon principal. O catálogo mantém os metadados da versão ativa e o histórico imutável fica em `model_asset_versions`, com número sequencial, chave de armazenamento, URL, formato, tamanho, checksum, status e indicador de versão ativa. A API privada permite listar, criar e ativar versões; somente versões `ready` podem ser ativadas. A criação de versão ainda aceita metadados de arquivo fornecidos pelo admin e será substituída pelo fluxo de upload validado antes da produção. A migration `0005_model_asset_versions` passou pela CI e pelos testes de integração PostgreSQL. O adapter OCI Object Storage com autenticação por Instance Principals e UploadManager está implementado com testes simulados. Ainda não há endpoint de upload integrado, validação do binário nem bucket provisionado; portanto o fluxo de upload não está funcional. A arquitetura planejada separa Neon (metadados e versões) de OCI Object Storage (arquivos). Consulte [a decisão de arquitetura e o fluxo proposto](../docs/3d-asset-storage-architecture.md). Nenhum bucket OCI foi provisionado nem IAM policy configurada. Consulte também `docs/oci-object-storage-decision.md` para a decisão de leitura pública sem listagem e escrita privada.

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

Depois do deploy, testar HTTPS externamente, CORS, envio de contato e acesso administrativo exclusivamente por túnel SSH. Somente então configurar `VITE_API_BASE_URL` no build do frontend; até lá, o Getform permanece como fallback.

## Segurança e limitações conhecidas

- Não publicar a API administrativa nem guardar login/token no frontend.
- Redis é privado e protegido por senha.
- Em produção, CORS deve conter somente origens HTTPS explícitas.
- A rede Docker `proxy_ingress` reserva `172.30.0.1` como gateway confiável do proxy; se a sub-rede for alterada no Compose, atualizar também `--forwarded-allow-ips` e validar o caminho Nginx → Docker.
- Rate limit: login administrativo 5/min e contato 3/h por IP.
- O consentimento registra timestamp UTC e versão do aviso; isso não substitui revisão jurídica e governança LGPD.
- Upload de arquivos ainda não está implementado; modelos são referenciados por URL.
- Admin ainda usa uma identidade configurada por ambiente; gestão de usuários, MFA e revogação de sessões são melhorias futuras.
- Antes de produção: configurar backup e testar restauração, monitoramento, rotação de segredos e smoke tests.


## Fluxo administrativo de upload GLB

O cadastro de um modelo cria apenas metadados em estado `pending`. O cliente não pode definir `file_url`, `storage_key`, checksum, tamanho ou estado de processamento. Esses valores são produzidos pelo servidor.

1. Criar modelo: `POST /api/v1/admin/models`.
2. Criar versão pendente: `POST /api/v1/admin/models/{asset_id}/versions` com `{"format":"glb"}`.
3. Enviar o arquivo: `PUT /api/v1/admin/models/{asset_id}/versions/{version_id}/upload`, multipart com campo `file`.
4. O servidor verifica assinatura e cabeçalho GLB 2.0, documento JSON interno, limite de tamanho, calcula SHA-256, envia para OCI e confere o tamanho via HEAD.
5. Somente depois disso a versão passa para `ready`; ativação é uma operação separada.
6. Ativar: `POST /api/v1/admin/models/{asset_id}/versions/{version_id}/activate`.

Configuração privada no serviço `admin-api`:
- `OCI_REGION`
- `OCI_STORAGE_NAMESPACE`
- `OCI_STORAGE_BUCKET`
- `OCI_PUBLIC_BASE_URL` (URL HTTPS base do bucket publicado)
- `MAX_MODEL_UPLOAD_BYTES` (padrão 100 MiB)

A autenticação OCI usa Instance Principals na VM. Não configure API keys OCI no .env. A URL pública deve apontar somente para o bucket dedicado configurado para leitura de objetos sem listagem. O endpoint de upload ainda precisa de teste ponta a ponta com bucket real e limite de corpo equivalente no Nginx (`client_max_body_size`).
