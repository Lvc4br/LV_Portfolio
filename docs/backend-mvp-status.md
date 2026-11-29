# Backend MVP — status de implementação

Status: fundação em branch de trabalho; ainda não integrada ao frontend nem implantada.

## Implementado

- API FastAPI com health endpoint.
- Modelos SQLAlchemy para projetos, assets 3D e mensagens.
- Endpoints públicos para projetos/modelos publicados.
- Endpoint de contato com validação de payload e honeypot básico.
- Token JWT para administração.
- CRUD administrativo de projetos e assets; consulta e atualização de status de mensagens.
- CORS configurável por ambiente.
- SQLite local e URL PostgreSQL configurável.
- Dockerfile e Docker Compose.
- Testes básicos e workflow Backend CI.
- Migrações versionadas com Alembic e schema inicial.
- Remoção de criação automática de tabelas durante a importação da aplicação.
- CI aplica migrações, verifica consistência entre modelos e migrações e executa testes.

## Próximas prioridades

1. Executar e avaliar o workflow no GitHub; corrigir qualquer falha encontrada.
2. Melhorar autenticação administrativa: hash de senha, credenciais não padrão obrigatórias em produção, rate limit de login, gestão de sessão/usuários e MFA conforme necessidade.
3. Rate limit e proteção antiabuso no endpoint de contato.
4. Validar transações, erros e respostas da API; expandir cobertura de testes.
5. Definir política de privacidade, retenção e exclusão das mensagens.
6. Conectar PostgreSQL/Neon por configuração segura e testar migrações nesse banco.
7. Integrar o frontend mantendo fallback até validação.
8. Definir storage seguro para mídia, sem upload público irrestrito.
9. Deploy HTTPS, backups, monitoramento e procedimento de recuperação.

## Fora do escopo imediato

- Construir ou modificar modelos 3D.
- Habilitar upload de GLB/GLTF antes de definir armazenamento e validação.
- Colocar a API em produção antes da revisão de segurança e dos testes de implantação.
