# Backend LV Portfolio

MVP de API FastAPI para projetos, assets 3D, contato e administração.

## Configurar
```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# Linux/macOS: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
# Edite ADMIN_PASSWORD e JWT_SECRET antes de executar
uvicorn app.main:app --reload
```
Swagger: http://localhost:8000/docs

## Endpoints
- GET /health
- GET /api/v1/projects e /api/v1/projects/{slug}
- GET /api/v1/models e /api/v1/models/{id}
- POST /api/v1/contact
- POST /api/v1/admin/token
- CRUD administrativo de projetos e assets 3D
- GET /api/v1/admin/messages; PATCH status de mensagens

## Observações de segurança / maturidade
- Troque senhas e JWT_SECRET antes de qualquer implantação.
- CORS restrito via variável CORS_ORIGINS.
- API de contato possui honeypot básico; ainda precisa rate limit, captcha opcional, política de privacidade e revisão de retenção antes da exposição pública.
- Upload de binários não está implementado: catálogo de modelos recebe URLs. Integre storage com validação, limites e scanning antes de habilitar upload.
- Admin autentica com segredo de ambiente; esta é uma base inicial, não um sistema de autenticação de produção completo (sem MFA, rate limit de login, recuperação ou gestão de usuários).
- Para produção: PostgreSQL, HTTPS, backups, monitoramento, migrações versionadas, rate limiting e revisão de segurança.
- SQLite é o default local para desenvolvimento; configurar DATABASE_URL para PostgreSQL em produção.
