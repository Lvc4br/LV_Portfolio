# Backend MVP — implementação inicial

Status: código de fundação criado em branch de trabalho; não implantado, não integrado ao frontend e ainda requer CI/testes.

## Implementado nesta etapa
- API FastAPI com health endpoint.
- Modelos SQLAlchemy para projetos, assets 3D e mensagens.
- Endpoints públicos para projetos/modelos publicados.
- Endpoint de contato com validação de payload e honeypot simples.
- Token JWT para admin.
- CRUD básico de projetos e assets; consulta e status de mensagens.
- CORS configurável por ambiente.
- SQLite local como default; URL PostgreSQL configurável.
- Dockerfile e compose.
- Testes básicos e workflow de CI backend.

## Ainda necessário antes de produção
- Executar CI e corrigir falhas.
- Alembic/migrações, evitar create_all em produção.
- Rate limit no contato e login; captcha opcional.
- Hash de senha e MFA/gestão de usuários para admin.
- Upload seguro/isolado para arquivos.
- Política de privacidade e retenção.
- Integração real do frontend com a API, sem retirar fallback local até validação.
- Deploy e monitoramento.
