# Implantação do painel administrativo na Vercel

## Decisão de arquitetura

O proprietário autorizou que a API administrativa seja acessível pela internet, desde que protegida por autenticação forte e MFA. A implantação deve manter isolamento entre os serviços:

- **Projeto público `luca-toniolo`:** serve o portfólio e a rota `/admin`. Não recebe senha administrativa, JWT secret, chaves MFA ou a role do banco `portfolio_admin`.
- **Projeto separado `luca-toniolo-admin-api`:** conecta o diretório `backend` como Root Directory e publica somente `backend/api/index.py`, que importa `app.admin_main:app`. Deve ter suas próprias variáveis de ambiente.
- **Banco:** a API administrativa usa exclusivamente a role `portfolio_admin`; nunca usar `portfolio_owner` ou a role pública no runtime administrativo.
- **CORS:** permitir somente a origem HTTPS oficial do dashboard. Não usar wildcard nem credenciais/cookies cross-origin.
- **Autenticação:** senha + TOTP obrigatório (ou recovery code de uso único), JWT curto, sessão persistida/revogável e auditoria transacional. O token fica somente na memória da aba.
- **Rate limiting:** contadores atômicos no PostgreSQL, compartilhados entre instâncias. A proposta está na PR #277 e depende da migration `0011_postgres_rate_limits`; não aplicar no Neon principal sem aprovação da janela.
- **OCI Compose:** continua privado e loopback-only; esta mudança não publica a porta administrativa do host OCI.

## Rotas

- Dashboard: `https://luca-toniolo.vercel.app/admin`
- API: domínio próprio do segundo projeto Vercel. O projeto público define `ADMIN_API_BASE_URL` (somente a origem HTTPS, não é segredo) e o build gera `dist/admin/config.js` com esse endereço. O arquivo-fonte `backend/admin-ui/config.js` mantém o modo same-origin para OCI.
- O projeto público não cria proxy para `/api/v1/admin/*`; a API administrativa é uma implantação independente.

## Variáveis necessárias

No projeto público `luca-toniolo`, definir `ADMIN_API_BASE_URL` como a origem HTTPS do segundo projeto (valor público, sem credenciais). O build valida a origem e gera `dist/admin/config.js`; enquanto a variável estiver vazia, o login falha fechado. Não inserir segredos nesse projeto.

No projeto administrativo, definir diretamente no painel Vercel, sem copiar valores secretos para GitHub, frontend ou chat:

Antes de cadastrar os segredos, gere-os localmente em `backend/` com `python scripts/generate_admin_secrets.py`. O script solicita a senha sem exibi-la, cria hash Argon2id e chaves independentes, grava `.env.admin.generated` com permissão `0600` e não imprime os valores. Copie cada variável para o ambiente Production do projeto `luca-toniolo-admin-api`; não envie o arquivo ou os valores no chat. O arquivo `.env.*` é ignorado pelo Git.

- `APP_ENV=production`
- `DATABASE_URL`: URL direta da role `portfolio_admin` (não a role owner nem public).
- `CORS_ORIGINS=https://luca-toniolo.vercel.app`
- `ADMIN_USERNAME`: identificador não padrão.
- `ADMIN_PASSWORD_HASH`: hash Argon2id da senha escolhida pelo proprietário.
- `JWT_SECRET`: segredo aleatório exclusivo com pelo menos 32 caracteres.
- `JWT_EXPIRE_MINUTES=20`
- `ADMIN_MFA_REQUIRED=true`
- `ADMIN_MFA_ENCRYPTION_KEY`: chave Fernet exclusiva.
- `ADMIN_MFA_RECOVERY_PEPPER`: segredo independente, com pelo menos 32 caracteres.

OCI variables não são necessárias para a leitura/edição básica de contatos e catálogo. O upload GLB é desativado no dashboard Vercel por causa do limite de corpo das funções serverless; o modo OCI continua com upload habilitado e depende dos buckets OCI configurados e validados.

## Bloqueios antes de ativar produção

O procedimento de backup, validação em clone, execução e recuperação do schema está detalhado em [`neon-production-migration-runbook.md`](./neon-production-migration-runbook.md). A autorização da API pública não substitui a aprovação separada exigida pelo runbook para alterar o Neon de produção.

1. O Neon principal foi verificado na revisão `0003_autoincrement_ids`; as migrations `0004–0010` necessárias ao modelo atual do backend administrativo ainda não foram aplicadas. Não executar migrations automaticamente no startup. Exigir backup verificável e plano de restore isolado, seguido de aprovação explícita para a janela de mudança.
2. A PR #277 substitui Redis/SlowAPI por contadores atômicos PostgreSQL, com identificadores HMAC e fail-closed. A migration `0011_postgres_rate_limits` ainda precisa ser validada e aprovada antes de qualquer aplicação no Neon principal.
3. Não há hash de senha, JWT secret, chave Fernet, pepper nem credencial TOTP operacional provisionados para este projeto. Criar/configurar esses valores diretamente no ambiente de destino.
4. O endpoint Vercel deve ser testado com OPTIONS/CORS, health/readiness, login sem MFA (rejeitado), login com MFA, replay TOTP, recovery code de uso único, expiração/revogação e isolamento da API pública.
5. O upload GLB é desativado no modo Vercel; o modo OCI privado preserva o envio multipart. Para reativar no Vercel, implementar upload direto e restrito para OCI com URL assinada de curta duração e validação server-side de hash/tamanho antes da publicação.
6. Vercel Hobby pode limitar a frequência de builds. Não atualizar o plano nem contratar infraestrutura paga sem aprovação específica.

## Segurança operacional

- Não ativar senha-only, MFA opcional, rate limiting em memória ou acesso administrativo pela API pública.
- Não registrar corpo de contato, email, senha, TOTP, recovery code, JWT, URL assinada ou variáveis de ambiente em logs.
- Não adicionar segredos ao arquivo `config.js`; ele contém apenas a URL pública da API.
- A rota `/admin` recebe `noindex`, CSP, `X-Frame-Options: DENY`, `nosniff` e `no-referrer`. Noindex não é mecanismo de autenticação.
- O dashboard só deve ser anunciado como operacional após todos os gates acima passarem em produção.
