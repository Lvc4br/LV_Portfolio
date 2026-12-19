# Backend MVP — status de implementação

Status: fundação integrada à `main` pelo PR #40 (merge squash `90628f69b60e72cc952db8859a04219d03be3e1d`). Backend CI da `main` concluiu com sucesso os testes, migrations, consistência Alembic, Compose, build Docker e integração PostgreSQL 16. Em 18/12/2026, a API pública tem entrypoint e deployment temporário na Vercel, e o frontend está configurado para chamá-la; porém o runtime ainda não foi validado como saudável. A PR #277 propõe substituir Redis/SlowAPI por contadores atômicos PostgreSQL; a migration 0011 ainda não foi aplicada no Neon principal. A Admin API permanece separada e não publicada.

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
- Job PostgreSQL 16 valida os contadores de rate limiting diretamente no banco, após a integração da PR #277.
- Rate limiting aplicado ao login (5/min por IP) e ao formulário de contato (3/h por IP).
- Rate limiting de produção usa contadores atômicos PostgreSQL; não há fallback em memória.
- Docker agora inclui os arquivos Alembic e aplica migrações antes de iniciar o servidor.

Backend CI integral validado também no commit integrado à `main` (`90628f69b60e72cc952db8859a04219d03be3e1d`): migrations, `alembic check`, testes SQLite, Compose, build Docker e integração PostgreSQL 16 com grants e testes API. O deployment temporário da função pública na Vercel não substitui a validação operacional; não considerar a API pronta enquanto a migration 0011, os testes de runtime e a conectividade com PostgreSQL não estiverem concluídos.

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
3. Validar rate limiting PostgreSQL e limites do proxy em ambiente real controlado.
4. Fazer revisão de compatibilidade e plano de rollback das migrations 0004–0010; qualquer aplicação no Neon principal exige autorização explícita.
5. Validar o runtime da API pública após aplicar a migration 0011 com aprovação; confirmar `/health`, `/ready`, CORS, leitura PostgreSQL e POST de contato antes de habilitar o fluxo como operacional.
6. Executar teste ponta a ponta com OCI real e carregamento de GLB no Three.js; upload simulado em CI não valida IAM, CORS ou infraestrutura real.
7. Definir o host definitivo (OCI ou alternativa aprovada), HTTPS, backups, monitoramento e recuperação somente após aprovação explícita de custo e arquitetura.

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


## Atualização operacional — 18 de dezembro de 2026

- **Frontend/Vercel:** o site está publicado. As variáveis de produção incluem `VITE_API_BASE_URL` apontando para a origem temporária do site e o rótulo `AMBIENTE TEMPORÁRIO · VERCEL`.
- **API pública:** `api/index.py` e o app FastAPI estão integrados. Há deployment da função no projeto Vercel, mas o estado READY do build não comprova startup saudável nem conectividade com o PostgreSQL.
- **Bloqueio de runtime:** a PR #277 remove a exigência de `RATE_LIMIT_STORAGE_URI` e introduz contadores PostgreSQL; a migration `0011_postgres_rate_limits` ainda precisa passar no CI e ser aplicada no Neon principal após backup/restore e aprovação explícita.
- **Banco:** `DATABASE_URL` está cadastrada com a role pública. O Neon principal permanece registrado na revisão `0003_autoincrement_ids`; migrations `0004`–`0010` seguem pendentes. Não executar sem backup restaurável, preflight e autorização explícita.
- **Contato:** o formulário frontend está configurado para a API, mas o envio ponta a ponta ainda não foi validado e não deve ser anunciado como funcional.
- **Administração:** a Admin API, login com MFA, rotas CRUD e interface estática (`backend/admin-ui`) estão implementados. Backend CI #50408013346 passou nos testes da UI, isolamento Compose, smoke Nginx, build da imagem e integração PostgreSQL. O Compose serve a UI somente em `127.0.0.1:8082`, com proxy interno para `admin-api:8001`; ainda não foi executada em host real nem implantada privadamente. Login/CRUD dependem das migrations 0007–0011 no alvo e da MFA provisionada. Não expor a UI ou a Admin API pela Vercel pública.
- **Armazenamento 3D:** OCI/buckets/IAM ainda não foram provisionados; upload real, publicação e carregamento GLB continuam pendentes.
- **Custo:** Nenhum serviço externo de cache deve ser provisionado; o rate limiting usa PostgreSQL. Infraestrutura definitiva só deve ser provisionada após conexão autorizada e avaliação explícita de custo.

Esta atualização substitui a afirmação anterior de que a variável frontend ainda não estava configurada, mas não altera o status da API como **não validada para produção**.
