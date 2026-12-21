> **Política substituída:** a hospedagem privada exclusiva por SSH descrita abaixo foi substituída pela decisão arquitetural registrada em [ADR 001 — Vercel + Neon](adr/001-admin-hosting-vercel-neon.md). O alvo aprovado é UI + API na Vercel, com Neon e SSO obrigatório; a ativação em produção continua bloqueada pelos gates do ADR. Este documento permanece como histórico dos riscos e do plano anterior, não como instrução operacional vigente.\n\n# Política de implantação do painel administrativo

> **Status: implantação pública na Vercel não aprovada.** Este documento substitui o procedimento antigo que descrevia a publicação da API administrativa na Vercel.

## Arquitetura obrigatória

A API administrativa e o painel devem permanecer privados:

- A vitrine pública (luca-toniolo) não recebe senha administrativa, JWT secret, chaves MFA ou credenciais da role portfolio_admin.
- A API pública FastAPI expõe somente catálogo e contato. Ela não importa app.admin_main nem possui rotas administrativas.
- A API administrativa roda em serviço separado, acessível somente por rede privada e túnel SSH.
- O painel administrativo é servido em loopback e encaminha suas chamadas à API administrativa pela rede privada. Não criar DNS, proxy público ou regra de firewall para as portas administrativas.
- O runtime administrativo usa exclusivamente a role portfolio_admin; a role portfolio_owner fica restrita ao processo de migrations.
- MFA TOTP é obrigatório, com recovery codes de uso único, sessões revogáveis e auditoria.

## Estado observado em 19/12/2026

Existe um projeto Vercel chamado luca-toniolo-admin-api, com deployments em estado Ready e aliases Vercel públicos. **Isso não é uma implantação aprovada nem comprova que a API esteja funcional ou segura para uso.**

A inspeção de metadados do projeto encontrou:

- A proteção por senha continua desativada; em 19/12/2026, a proteção SSO foi ativada para todos os deployments do projeto como contenção temporária. Isso exige autenticação Vercel, mas **não substitui** a hospedagem privada por rede privada e túnel SSH descrita nesta política.
- Variáveis administrativas obrigatórias ausentes: ADMIN_USERNAME, ADMIN_PASSWORD_HASH, JWT_SECRET, ADMIN_MFA_ENCRYPTION_KEY e ADMIN_MFA_RECOVERY_PEPPER.
- APP_ENV=production e ADMIN_MFA_REQUIRED=true estão configuradas. A validação de segurança em AdminSettings deve impedir o startup quando os segredos obrigatórios não existem; deployment Ready significa apenas que o build foi implantado.
- Não foram encontrados logs de runtime nem evidência de health/readiness bem-sucedidos. Os endpoints não foram validados ponta a ponta.
- O projeto público do portfólio não tem ADMIN_API_BASE_URL configurada; o dashboard não deve ser considerado conectado.

Por segurança, não provisionar credenciais administrativas nesse projeto Vercel, não habilitar login e não anunciar o dashboard como operacional. Não inserir segredos em chat, issues, commits ou variáveis VITE_*. A existência do deployment e dos aliases precisa ser tratada como configuração residual a revisar antes de qualquer uso.

## Variáveis e provisionamento privado

O provisionamento deve ocorrer somente no host privado aprovado, em arquivo de ambiente com permissão 0600. Use backend/scripts/generate_admin_secrets.py em ambiente confiável para gerar hash Argon2id e segredos independentes. O script grava o arquivo local sem imprimir os valores; não envie o arquivo ou seus valores ao chat.

Variáveis obrigatórias no serviço privado:

- APP_ENV=production
- DATABASE_URL: URL da role portfolio_admin.
- ADMIN_USERNAME: identificador não padrão.
- ADMIN_PASSWORD_HASH: hash Argon2id; nunca senha em texto puro.
- JWT_SECRET: segredo aleatório exclusivo com pelo menos 32 caracteres.
- JWT_EXPIRE_MINUTES=20
- ADMIN_MFA_REQUIRED=true
- ADMIN_MFA_ENCRYPTION_KEY: chave Fernet exclusiva.
- ADMIN_MFA_RECOVERY_PEPPER: segredo independente com pelo menos 32 caracteres.
- CORS_ORIGINS: origens HTTPS estritamente necessárias para o painel privado.

Não copiar segredos para o frontend. O dashboard público não deve armazenar JWT nem credenciais administrativas.

## Gates antes de habilitar o painel

1. Provisionar host e rede privados; confirmar que portas administrativas não são acessíveis pela internet.
2. Validar backup restaurável, ensaio de recuperação, revisão de grants e plano de rollback.
3. Obter autorização explícita para a janela e o alvo exatos antes de aplicar migrations no Neon principal.
4. Provisionar secrets e MFA no host privado, nunca na Vercel pública.
5. Validar health/readiness, login com TOTP, rejeição de senha sem MFA, replay TOTP, recovery code de uso único, expiração/revogação e auditoria.
6. Confirmar acesso somente pelo túnel SSH e ausência de rotas administrativas na API pública.
7. Só então marcar o painel como operacional.

A autorização para publicar a vitrine ou a API pública não autoriza a exposição da API administrativa. Nenhuma etapa deste documento autoriza migrations no banco principal, contratação de infraestrutura ou alteração de plano.
