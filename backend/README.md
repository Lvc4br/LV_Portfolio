# Backend LV Portfolio

Backend dividido em dois serviços FastAPI: API pública para a vitrine e API administrativa privada. O site público não contém login nem painel administrativo. A API administrativa não deve ser publicada no proxy público.

## Configurar localmente

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Configure DATABASE_URL com portfolio_app e MIGRATION_DATABASE_URL com portfolio_owner.
# Gere um hash Argon2 para a senha administrativa:
python -c "from pwdlib import PasswordHash; print(PasswordHash.recommended().hash('sua-senha-forte'))"
# Cole o resultado em ADMIN_PASSWORD_HASH no .env.
# Gere um segredo JWT exclusivo:
python -c "import secrets; print(secrets.token_urlsafe(48))"
# Cole o resultado em JWT_SECRET no .env.
alembic upgrade head
uvicorn app.main:app --reload
```

Swagger: http://localhost:8000/docs  
Liveness: http://localhost:8000/health  
Readiness (checks database): http://localhost:8000/ready

Sempre aplique as migrações antes de iniciar a API. A aplicação não cria nem altera tabelas automaticamente ao importar o módulo.

## Migrações

Criar uma migração após alterar os modelos:

```bash
alembic revision --autogenerate -m "describe schema change"
alembic upgrade head
```

Verificar se os modelos e o histórico estão sincronizados:

```bash
alembic check
```

Reverter uma migração (somente após avaliar o impacto):

```bash
alembic downgrade -1
```

### URLs separadas para aplicação e migrações

- `PUBLIC_DATABASE_URL`: conexão pooled da role `portfolio_public`, com SELECT em projetos/modelos e INSERT somente em mensagens de contato.
- `ADMIN_DATABASE_URL`: conexão pooled da role `portfolio_admin`, com CRUD nas tabelas da aplicação, sem acesso à `alembic_version`.
- `MIGRATION_DATABASE_URL`: conexão direta (sem `-pooler`) com a role proprietária `portfolio_owner`. Somente o serviço `migrate` recebe esta URL; ela nunca é passada aos serviços de API.

Não dê permissões de proprietário à role usada pela API. Não execute Alembic com a URL pooled do PgBouncer.

## Neon provisionado

Projeto: `lv-portfolio-db`  
Database: `portfolio`  
Branch: `main`  
Região: São Paulo  
PostgreSQL: 16

A migração `0001_initial` foi aplicada e verificada no ambiente Neon provisionado. As migrações `0002_contact_consent` e `0003_autoincrement_ids` adicionam evidência de consentimento e corrigem a geração automática dos IDs quando ausente no schema existente; ambas serão aplicadas pelo próximo deploy/migration run. A role legada `portfolio_app` ainda possui permissões amplas e não deve ser usada pelos containers após a criação e validação das roles dedicadas `portfolio_public` e `portfolio_admin`. A role proprietária fica reservada às migrações.

## Execução com Docker Compose

O Compose inicia quatro serviços: `migrate` (one-shot Alembic), `api` pública (127.0.0.1:8000), `admin-api` privada (127.0.0.1:8001) e Redis em rede interna, sem porta pública. O serviço administrativo é um processo FastAPI separado, não é encaminhado pelo Nginx público e não possui CORS, Swagger ou OpenAPI habilitados. Acesso operacional deve ocorrer por túnel SSH, por exemplo `ssh -L 8001:127.0.0.1:8001 usuario@servidor`; depois, o operador acessa `http://127.0.0.1:8001` localmente. Não crie registro DNS público nem regra de firewall para a porta 8001. O healthcheck público `/ready` verifica o banco; `/health` é apenas liveness.

1. Copie `.env.example` para `.env`.
2. Configure `PUBLIC_DATABASE_URL` com a role `portfolio_public`, `ADMIN_DATABASE_URL` com a role `portfolio_admin`, `MIGRATION_DATABASE_URL` com a role proprietária direta `portfolio_owner`, os segredos administrativos e `REDIS_PASSWORD`.
3. Execute:

```bash
docker compose up -d --build
docker compose ps
docker compose logs -f api
```

O serviço one-shot `migrate` executa `alembic upgrade head` com a credencial `portfolio_owner` e precisa terminar com sucesso antes dos serviços de API iniciarem. Essa credencial não é passada aos containers `api` ou `admin-api`. A API pública recebe somente `PUBLIC_DATABASE_URL` da role `portfolio_public`, CORS e Redis; o serviço administrativo recebe `ADMIN_DATABASE_URL` da role `portfolio_admin` e os segredos de autenticação. Nenhum dos serviços de API recebe `MIGRATION_DATABASE_URL`. Redis fica em rede interna do Compose e exige senha; seus dados ficam no volume `redis-data`.

## Variáveis obrigatórias no host de produção

Configure os valores como variáveis de ambiente ou em `backend/.env` no servidor, nunca em arquivos versionados:

- `APP_ENV=production`
- `PUBLIC_DATABASE_URL` deve usar a role `portfolio_public` (preferencialmente pooled), com privilégios mínimos para leitura pública e inserção de mensagens.
- `ADMIN_DATABASE_URL` deve usar a role `portfolio_admin` (preferencialmente pooled), com CRUD nas tabelas da aplicação, sem privilégios em `alembic_version`.
- `MIGRATION_DATABASE_URL` deve ser PostgreSQL direto, sem `-pooler`, com a role `portfolio_owner`; é consumida somente pelo serviço temporário `migrate`.
- `ADMIN_USERNAME` (identidade privada, não `admin`; entregue somente ao serviço privado)
- `ADMIN_PASSWORD_HASH` (hash Argon2; entregue somente ao serviço privado)
- `JWT_SECRET` (segredo aleatório exclusivo, no mínimo 32 caracteres; entregue somente ao serviço privado)
- `JWT_EXPIRE_MINUTES=20`
- `CORS_ORIGINS` (origem HTTPS exata do site)
- `REDIS_PASSWORD` (segredo aleatório forte e exclusivo)
- `RATE_LIMIT_STORAGE_URI` é configurada pelo Compose para o Redis privado

Gere hash e segredos localmente ou em ambiente seguro. Nunca envie valores secretos por issue, commit, chat público ou variável `VITE_*`. O repositório não contém as credenciais do Neon. O Compose não configura TLS público: Nginx ou outro proxy reverso deve terminar HTTPS e encaminhar para `127.0.0.1:8000`.

Comandos de release (executar em ambiente controlado com a credencial de migração):

```bash
cd backend
alembic upgrade head
alembic check
```

## Endpoints atuais

- GET `/health` (liveness)
- GET `/ready` (readiness com verificação do banco)
- GET `/api/v1/projects` e `/api/v1/projects/{slug}`
- GET `/api/v1/models` e `/api/v1/models/{id}`
- POST `/api/v1/contact`
- A API pública não registra nenhuma rota `/api/v1/admin/*`.
- A API privada `app.admin_main:app`, disponível somente em `127.0.0.1:8001`, oferece login e CRUD administrativo de projetos, assets 3D e mensagens. Todas as operações administrativas exigem bearer token.

## Testes

```bash
pytest -q
```

O workflow Backend CI aplica as migrações, verifica divergências entre modelos e migrações e executa os testes em SQLite e PostgreSQL 16 com Redis 7.

## Deploy automatizado na Oracle Cloud

Quando a API estiver publicada, configure `VITE_API_BASE_URL` no ambiente de build do frontend com a URL pública HTTPS (sem barra final). O formulário envia JSON para `/api/v1/contact`. Enquanto a variável estiver vazia, o formulário mantém o provedor Getform atual como fallback, evitando interromper o contato antes do deploy.

O workflow `.github/workflows/deploy-oci-backend.yml` é manual e usa o environment `production`. Ele publica somente o diretório `backend/` em `/opt/luca-portfolio-backend`, nunca sincroniza o arquivo `.env`, executa `docker compose up -d --build` (migração one-shot + APIs + Redis) e exige que as duas APIs respondam antes de concluir. O serviço `migrate` é o único que recebe `MIGRATION_DATABASE_URL`; a API pública não recebe segredos administrativos nem a credencial proprietária do banco.

Pré-requisitos no servidor:
- Ubuntu com Docker Engine, plugin Docker Compose e `curl`.
- Usuário SSH dedicado, sem login root, com acesso ao Docker e escrita em `/opt/luca-portfolio-backend`.
- Arquivo `/opt/luca-portfolio-backend/.env` criado manualmente e protegido (`chmod 600`), com todas as variáveis de produção descritas acima.
- Nginx configurado para encaminhar o hostname público da API para `127.0.0.1:8000`, com TLS válido. O modelo está em `deploy/oci/nginx-api.conf.example`; substitua o hostname de exemplo e configure TLS antes de expor o serviço.
- Firewall OCI permitindo 22 somente a partir de IPs administrativos, e 80/443 conforme DNS/TLS; não abra 8000 nem 6379 publicamente.

Secrets necessários no GitHub Actions (Settings → Secrets and variables → Actions):
- `OCI_SSH_HOST`, `OCI_SSH_USER`, `OCI_SSH_PRIVATE_KEY`, `OCI_KNOWN_HOSTS` — os mesmos secrets SSH usados pelo deploy do frontend.
- Proteja o environment `production` com revisores obrigatórios e restrição à branch aprovada antes de habilitar deploy.

Execução: Actions → Deploy Backend to Oracle Cloud → Run workflow. Se o arquivo `.env`, Docker ou Compose não estiver pronto no servidor, o workflow interrompe antes de copiar e iniciar o serviço. Ele não provisiona VM, DNS, TLS nem secrets.

## Limitações de segurança e produção

- A senha administrativa deve ser armazenada somente como hash Argon2 em ADMIN_PASSWORD_HASH; nunca use senha em texto puro.
- Em APP_ENV=production, a API rejeita username padrão, hash ausente, JWT secret fraco/padrão, CORS wildcard e duração de token fora do intervalo permitido.
- Gere JWT_SECRET aleatório e exclusivo por ambiente; nunca reutilize o segredo de desenvolvimento.
- CORS deve conter somente as origens reais do frontend.
- Login administrativo é limitado a 5 tentativas por minuto por IP; contato é limitado a 3 envios por hora por IP. Em desenvolvimento usa armazenamento em memória; em produção exige Redis compartilhado via RATE_LIMIT_STORAGE_URI.
- O honeypot é apenas uma camada anti-bot básica. O formulário exige confirmação do aviso de privacidade e registra timestamp UTC e versão do aviso; isso comprova o registro técnico da confirmação, não substitui revisão jurídica nem outras obrigações de transparência, retenção e atendimento aos direitos dos titulares.
- Upload de binários não está implementado: os registros de modelos recebem URLs. Não habilite upload sem validação de conteúdo, limites, nomes gerados e storage isolado.
- Admin ainda usa uma única identidade configurada por ambiente e JWT; faltam gestão de usuários, revogação/rotação de sessões e MFA.
- Antes de produção: configurar TLS, backups com teste de restauração, monitoramento, anti-bot, privacidade e revisão de segurança.
