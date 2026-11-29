# Backend LV Portfolio

API FastAPI para conteúdo do portfólio, mensagens de contato e administração. Esta implementação está em desenvolvimento e não deve ser exposta em produção até concluir o checklist de segurança.

## Configurar localmente

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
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

## Endpoints atuais

- GET `/health`
- GET `/api/v1/projects` e `/api/v1/projects/{slug}`
- GET `/api/v1/models` e `/api/v1/models/{id}`
- POST `/api/v1/contact`
- POST `/api/v1/admin/token`
- CRUD administrativo de projetos e assets 3D
- GET `/api/v1/admin/messages`; PATCH para status de mensagens

## Banco de dados

SQLite é apenas o padrão local. Para PostgreSQL, configure `DATABASE_URL` no ambiente com uma URL compatível com psycopg, por exemplo:

```text
postgresql+psycopg://USER:PASSWORD@HOST:5432/DATABASE
```

Não coloque credenciais reais no repositório. Migrações são aplicadas explicitamente pelo comando `alembic upgrade head`.

## Testes

```bash
pytest -q
```

O workflow Backend CI aplica as migrações, verifica divergências entre modelos e migrações e executa os testes.

## Limitações de segurança e produção

- A senha administrativa deve ser armazenada somente como hash Argon2 em ADMIN_PASSWORD_HASH; nunca use senha em texto puro.
- Em APP_ENV=production, a API rejeita username padrão, hash ausente, JWT secret fraco/padrão, CORS wildcard e duração de token fora do intervalo permitido.
- Gere JWT_SECRET aleatório e exclusivo por ambiente; nunca reutilize o segredo de desenvolvimento.
- CORS deve conter somente as origens reais do frontend.
- Login administrativo é limitado a 5 tentativas por minuto por IP; contato é limitado a 3 envios por hora por IP. Em desenvolvimento usa armazenamento em memória; em produção exige Redis compartilhado via RATE_LIMIT_STORAGE_URI.
- O honeypot é apenas uma camada anti-bot básica; ainda faltam proteção antiabuso adicional, política de privacidade, retenção e processo de exclusão.
- Upload de binários não está implementado: os registros de modelos recebem URLs. Não habilite upload sem validação de conteúdo, limites, nomes gerados e storage isolado.
- Admin ainda usa uma única identidade configurada por ambiente e JWT; faltam gestão de usuários, revogação/rotação de sessões e MFA.
- Antes de produção: configurar PostgreSQL, Redis, TLS, backups com teste de restauração, monitoramento, anti-bot, privacidade e revisão de segurança.
