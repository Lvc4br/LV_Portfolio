# MFA administrativa — implementação e critérios

**Status:** implementação funcional validada no Backend CI (SQLite + PostgreSQL 16 + Docker build) no commit `cd1e369`; ainda não provisionada nem ativada em produção.  
**Escopo:** API administrativa isolada em deployment separado, acessível pela internet apenas com senha + MFA. A API pública do portfólio continua sem login, sessão ou rotas administrativas.

## O que já foi implementado

- Dependências explícitas pyotp e cryptography.
- Migration 0009_admin_mfa_credentials, com segredo cifrado, estado de ativação, último passo TOTP consumido e hashes de códigos de recuperação.
- Modelos SQLAlchemy alinhados com a migration.
- Primitivas TOTP com janela limitada de ±1 passo, cifragem Fernet e HMAC com pepper independente para códigos de recuperação.
- Login privado aceita senha + TOTP ou senha + código de recuperação; exatamente um segundo fator.
- Senha correta sem segundo fator não cria sessão quando a credencial MFA está ativa.
- Em produção, ADMIN_MFA_REQUIRED é obrigatório e a inicialização falha se estiver desativado ou sem chave Fernet/pepper.
- Consumo atômico do passo TOTP e do código de recuperação para rejeitar reutilização concorrente.
- Falhas de autenticação são auditadas sem registrar username, senha, código, segredo, URI ou token.
- O serviço público não recebe as variáveis secretas MFA; migration e API pública também não as recebem.
- As configurações administrativas são instanciadas somente em app.admin_core, importado pela API privada e pelo CLI; a API pública importa apenas app.core.Settings.
- O container migrate usa MIGRATION_MODE=true, exige a URL direta de portfolio_owner e não recebe ADMIN_DATABASE_URL, secrets MFA, Redis ou configuração de CORS de API.
- CI inclui verificação de grants nas tabelas MFA.

## Provisionamento em duas fases

O comando operacional é executado localmente no host administrativo, nunca por endpoint HTTP:

1. Gerar material de inscrição em arquivo novo com permissão 0600:
   python -m app.provision_mfa --output /caminho-protegido/admin-mfa-bootstrap.json
2. Importar o URI TOTP no autenticador e guardar os códigos de recuperação offline.
3. Confirmar posse do autenticador e ativar a credencial:
   python -m app.provision_mfa --activate-code 123456

A primeira etapa grava o segredo cifrado e os hashes de recuperação, mas deixa a credencial pendente/desativada. A segunda exige um TOTP válido, ativa a credencial, grava o passo usado na ativação para impedir que o mesmo código seja reutilizado imediatamente no login, revoga todas as sessões administrativas existentes e registra o evento admin.mfa.activate na mesma transação.

O arquivo de bootstrap é criado com O_EXCL e permissão 0600; um caminho já existente nunca é sobrescrito ou removido. O arquivo contém segredo TOTP e códigos de recuperação em texto claro, portanto deve ser transferido por canal seguro e removido após a guarda apropriada; exclusão simples não garante sobrescrita física em SSD, portanto o host deve usar armazenamento criptografado. O nome admin-mfa-bootstrap*.json também está no .gitignore.

No host OCI, quando o serviço estiver implantado e autorizado, o operador pode executar o comando dentro do container administrativo e copiar o arquivo para uma pasta local protegida:
1. docker compose exec admin-api python -m app.provision_mfa --output /dev/shm/admin-mfa-bootstrap.json
2. docker cp "$(docker compose ps -q admin-api)":/dev/shm/admin-mfa-bootstrap.json ./admin-mfa-bootstrap.json
3. chmod 600 ./admin-mfa-bootstrap.json
4. docker compose exec admin-api rm -f /dev/shm/admin-mfa-bootstrap.json
5. Após importar o autenticador, ativar com docker compose exec admin-api python -m app.provision_mfa --activate-code 123456

O material de inscrição nunca deve ser enviado ao repositório, anexado a issue/PR ou impresso em logs. O comando de ativação não recebe nem imprime o segredo.

O provisionamento falha se já existir uma credencial para o administrador. Reinscrição e recuperação administrativa exigem procedimento operacional separado, auditado e com revogação de sessões; não existe endpoint de autoinscrição ou fallback password-only.

## Fluxo de login

- Campos: username, password e exatamente um entre totp_code ou recovery_code.
- A credencial MFA ativa exige segundo fator independentemente da configuração permissiva de desenvolvimento.
- ADMIN_MFA_REQUIRED=true em produção também bloqueia login se ainda não houver credencial ativa.
- TOTP aceita o passo atual ±1, com comparação temporal e atualização condicional no banco.
- Código de recuperação é normalizado para ASCII, transformado em HMAC-SHA256 com pepper independente e consumido por UPDATE ... WHERE consumed_at IS NULL.
- A sessão e o evento de login bem-sucedido só são persistidos após o fator ser validado/consumido.
- Respostas externas de falha são genéricas; limite de tentativas permanece ativo.

## Persistência e privilégios

- admin_mfa_credentials: identidade administrativa, segredo cifrado, enabled, instante de ativação e último passo TOTP consumido.
- admin_mfa_recovery_codes: digest HMAC único, credencial associada e instante de consumo.
- A role portfolio_admin recebe SELECT/INSERT/UPDATE e uso das sequences necessárias.
- O privilégio PUBLIC é revogado nas duas tabelas; a role pública não recebe privilégios.
- ADMIN_MFA_ENCRYPTION_KEY e ADMIN_MFA_RECOVERY_PEPPER são exclusivos do container admin-api; não são passados à API pública nem ao container de migrations.
- A chave Fernet não pode ser igual ou derivada de JWT_SECRET; ambas são secrets independentes.

## Critérios de teste

Já há testes para:
- Cifragem e decifragem do segredo, inclusive rejeição de chave incorreta.
- TOTP atual, código inválido e janela estreita de relógio.
- Hash de recuperação com pepper independente e normalização ASCII.
- Login sem segundo fator, TOTP inválido, TOTP válido, replay, recovery code de uso único e rejeição quando dois fatores são enviados.
- Ausência da rota de login na API pública.
- Provisionamento em duas fases, prova TOTP de ativação, permissões 0600 e preservação de arquivos de saída preexistentes.
- Testes concorrentes de consumo TOTP e recovery code no job PostgreSQL.
- Ativação MFA revoga sessões administrativas anteriores e gera evento de auditoria.
- Falha simulada após flush de sessão/auditoria reverte também o passo TOTP consumido, sem deixar sessão parcial.
- Inicialização de produção rejeita MFA desativada, chave Fernet inválida ou chave igual ao JWT secret.

Backend CI integral passou no commit `cd1e369`: migrations, `alembic check`, testes SQLite, Docker Compose, build da imagem e job PostgreSQL 16 (migrations, grants, consistência e testes de API/concor­rência).

## Segurança operacional e limites

- Nenhuma migration 0009 foi aplicada no Neon principal.
- Nenhuma credencial MFA real foi provisionada.
- Nenhum secret real foi criado, enviado ou registrado no GitHub.
- O host OCI permanece fora desta implantação. A publicação da Admin API em projeto Vercel separado foi autorizada pelo proprietário; a criação do projeto e a configuração operacional aguardam os gates documentados (Redis, migrations, secrets e enrollment TOTP).
- A implementação está validada em CI. O proprietário autorizou em 18/12/2026 a exposição da API administrativa isolada na internet, protegida por senha + MFA. A ativação operacional continua pendente de migrations autorizadas (0004–0010), Redis compartilhado, criação do projeto Vercel separado, configuração de secrets e provisionamento TOTP controlado.
