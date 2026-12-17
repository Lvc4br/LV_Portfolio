# Backend MVP — status de implementação

Status: fundação integrada à `main` pelo PR #40 (merge squash `90628f69b60e72cc952db8859a04219d03be3e1d`). Backend CI da `main` concluído com sucesso em 29/11/2026, incluindo testes, migrations, consistência Alembic, Compose, build Docker e integração PostgreSQL 16 com grants e testes da API. O backend ainda não foi implantado e não está conectado ao frontend.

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
- Job PostgreSQL 16 também usa Redis 7 para validar armazenamento compartilhado do rate limiter; execução mais recente passou.
- Rate limiting aplicado ao login (5/min por IP) e ao formulário de contato (3/h por IP).
- Armazenamento em memória apenas para desenvolvimento; configuração de produção exige URI Redis compartilhada.
- Docker agora inclui os arquivos Alembic e aplica migrações antes de iniciar o servidor.

Backend CI integral validado também no commit integrado à `main` (`90628f69b60e72cc952db8859a04219d03be3e1d`): migrations, `alembic check`, testes SQLite, Compose, build Docker e integração PostgreSQL 16 com grants e testes API. O backend continua não implantado e não deve ser exposto publicamente antes da revisão operacional/segurança.

## Segurança administrativa — MFA implementada e validada em CI

- Migration 0009 e modelos para credenciais MFA cifradas e códigos de recuperação por HMAC.
- Login privado com senha + TOTP ou recovery code; nenhum JWT/sessão é criado antes da validação do segundo fator.
- Produção exige ADMIN_MFA_REQUIRED=true e chave Fernet/pepper exclusivos; falha fechada se a credencial não estiver ativa.
- Provisionamento local em duas fases: arquivo temporário 0600 e ativação após prova TOTP.
- Ativação revoga sessões administrativas anteriores e grava evento de auditoria.
- TOTP/recovery code têm consumo atômico; testes cobrem replay e concorrência PostgreSQL.
- Segredos MFA não são enviados à API pública nem ao serviço de migrations.
- Backend CI passou no commit `cd1e369`, incluindo testes de replay, concorrência PostgreSQL, rollback transacional e provisionamento em duas fases; MFA ainda não provisionada no Neon/OCI.

## Próximas prioridades (estado após integração na main)

1. Definir e aprovar o prazo de retenção de mensagens e logs; automatizar expurgo somente após essa política. A exclusão manual auditada de mensagens já foi implementada.
2. Adicionar procedimento auditado de rotação/recuperação MFA e gestão de identidade administrativa.
3. Validar rate limiting Redis e limites do proxy em ambiente real controlado.
4. Fazer revisão de compatibilidade e plano de rollback das migrations 0004–0010; qualquer aplicação no Neon principal exige autorização explícita.
5. Integrar o frontend somente depois de API e armazenamento publicados e validados; até lá, o formulário público permanece desabilitado quando a API não está configurada.
6. Executar teste ponta a ponta com OCI real e carregamento de GLB no Three.js; upload simulado em CI não valida IAM, CORS ou infraestrutura real.
7. Provisionar OCI, HTTPS, backups, monitoramento e recuperação somente após aprovação explícita.

## Fora do escopo imediato

- Construir ou modificar modelos 3D.
- Publicar o fluxo de upload GLB antes de validar OCI/IAM, integridade, entrega HTTP e carregamento real no Three.js.
- Colocar a API em produção antes da revisão de segurança e dos testes de implantação.


## Atualização — 17 de dezembro de 2026

As PRs #226 e #227 foram integradas à `main` por squash merge, com Backend CI aprovado em cada branch:

- **PR #226 — exclusão auditada de mensagens:** `DELETE /api/v1/admin/messages/{message_id}` exige confirmação explícita. A exclusão e o evento `contact.erase` são gravados na mesma transação; o evento registra apenas metadados operacionais e o ID da entidade, sem replicar nome, e-mail, assunto ou conteúdo.
- **PR #227 — feed privado de auditoria:** `GET /api/v1/admin/audit` oferece paginação e filtros por tipo de evento/entidade e ID. Exige autenticação e pertence somente à Admin API.
- CI de ambas as PRs aprovou testes SQLite e PostgreSQL 16, migrations, consistência Alembic, grants, configuração Compose, build Docker e auditoria de dependências.

### Limites que permanecem

- A exclusão de mensagens é manual e sob demanda; não existe política de retenção aprovada nem job de expurgo automático.
- O feed de auditoria é uma API privada, não um dashboard; a interface administrativa permanece fora desta etapa.
- O backend continua sem deployment de produção e sem integração ativa com o frontend.
- Nenhuma migration foi aplicada ao Neon principal. A branch Neon permanece sujeita à verificação de estado, backup/restore e autorização antes de qualquer alteração.
- OCI, IAM, buckets, VM, DNS, TLS, backups e monitoramento ainda não foram provisionados/validados.
- MFA não foi provisionada em produção; rotação/recuperação e política de retenção de sessões/auditoria continuam pendentes.
- O fluxo GLB tem validação automatizada e armazenamento simulado em CI, mas falta teste real OCI e carregamento no viewer Three.js.

Essas entregas melhoram a base de privacidade e observabilidade, mas **não alteram o status de não operacional em produção**.
