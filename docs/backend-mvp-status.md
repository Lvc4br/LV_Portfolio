# Backend MVP — status de implementação

Status: fundação em branch de trabalho; ainda não integrada ao frontend nem implantada.

## Implementado

- API FastAPI com health endpoint.
- Modelos SQLAlchemy para projetos, assets 3D e mensagens.
- Endpoints públicos para projetos/modelos publicados.
- Endpoint de contato com validação de payload e honeypot básico.
- Token JWT para administração.
- CRUD administrativo de projetos e assets; consulta e atualização de status de mensagens.\n- Inbox administrativa de mensagens com busca (nome/email/assunto), filtro por status e paginação limitada; inclui timestamp.\n- Endpoint autenticado de resumo por status e total geral.
- CORS configurável por ambiente.
- SQLite local e URL PostgreSQL configurável.
- Dockerfile e Docker Compose.
- Testes básicos e workflow Backend CI.
- Migrações versionadas com Alembic e schema inicial.
- Remoção de criação automática de tabelas durante a importação da aplicação.
- CI aplica migrações, verifica consistência entre modelos e migrações e executa testes.

## Segurança administrativa — implementado nesta etapa

- Senha administrativa validada com hash Argon2 via pwdlib; não há mais comparação com senha em texto puro.
- Autenticação falha de forma fechada quando hash não está configurado.
- Configuração de produção valida username, hash, JWT secret, CORS sem wildcard e duração de token.
- Testes adicionados para login válido, senha incorreta e acesso com bearer token.
- Backend CI passou após correções de dependências e integração do rate limiter.
- Job de integração PostgreSQL 16 aplica migrações, verifica consistência e executa testes da API contra PostgreSQL; execução confirmada com sucesso.
- Job PostgreSQL também usa Redis 7 para validar armazenamento compartilhado do rate limiter. A execução falhou na coleta de testes por falta do pacote Python redis; dependência adicionada e CI será reexecutado.
- Rate limiting aplicado ao login (5/min por IP) e ao formulário de contato (3/h por IP).
- Armazenamento em memória apenas para desenvolvimento; configuração de produção exige URI Redis compartilhada.
- Docker agora inclui os arquivos Alembic e aplica migrações antes de iniciar o servidor.

Atenção: ainda falta confirmar CI verde após estas alterações e executar teste integrado com Redis. O backend continua não sendo apropriado para exposição pública.

## Próximas prioridades

1. Executar e avaliar o workflow no GitHub; corrigir qualquer falha encontrada.
2. Melhorar autenticação administrativa: gestão de usuários, revogação/rotação de sessões e MFA conforme necessidade.
3. Testar Redis compartilhado e ampliar proteção antiabuso do contato.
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
