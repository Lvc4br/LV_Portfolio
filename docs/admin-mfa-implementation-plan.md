# Plano de implementação — MFA administrativa

**Status:** desenho aprovado para implementação na branch `feat/backend-foundation`; ainda não habilitado em produção.  
**Escopo:** somente a API administrativa privada. A vitrine pública continuará sem login, sessão ou painel administrativo.

## Objetivo e invariantes

- Exigir senha **e** segundo fator antes de criar qualquer `AdminSession` ou emitir JWT.
- Não manter endpoint HTTP de bootstrap, fallback password-only, bypass de emergência ou MFA opcional quando a credencial estiver ativa.
- Não expor MFA, QR code, segredo TOTP ou códigos de recuperação no frontend público, logs, telemetria ou respostas de erro.
- Preservar o acesso administrativo somente pelo serviço privado/túnel SSH.
- Não habilitar a funcionalidade no Neon principal ou em OCI como parte desta implementação.

## Fluxo de provisionamento

A primeira inscrição será feita por comando operacional local, executado em ambiente confiável com acesso à base administrativa. Não haverá endpoint público ou rota de autoinscrição.

1. O operador executa um comando de provisionamento autenticado no host administrativo.
2. O comando gera segredo TOTP aleatório, cifra o segredo com Fernet e a chave exclusiva `ADMIN_MFA_ENCRYPTION_KEY`.
3. A chave de cifragem é independente de `JWT_SECRET`, armazenada somente no secret manager/ambiente privado e nunca no banco.
4. O comando grava a credencial e os hashes dos códigos de recuperação numa transação.
5. O URI otpauth e os códigos de recuperação são entregues uma única vez em arquivo local com permissões restritas. O arquivo não é versionado nem enviado ao navegador.
6. O operador confirma a configuração no autenticador. O login já exige o TOTP provisionado; não existe fase de login apenas com senha após o provisionamento.

O provisionamento deve falhar de forma segura se já existir credencial ativa. Rotação/reinscrição exigirá procedimento operacional explícito, autenticação do operador e revogação de todas as sessões existentes.

## Login

- O formulário OAuth2 recebe `username`, `password` e `totp_code`.
- Senha incorreta, código ausente/incorreto, credencial ausente ou falha de decifragem não emitem JWT nem criam sessão.
- O código TOTP é validado com janela pequena e documentada (passo atual ±1).
- O passo TOTP aceito é persistido de forma atômica para impedir reutilização do mesmo código em requisições concorrentes.
- Código de recuperação pode substituir o TOTP uma única vez. O hash é consumido atomicamente; o valor original nunca é persistido.
- Mensagens de erro externas são genéricas para não revelar se usuário, senha ou MFA estavam corretos.
- Toda tentativa relevante é auditada sem registrar senha, código, segredo, URI, token ou código de recuperação.
- Rate limit continua ativo e testes devem comprovar que falhas MFA não geram sessão.

## Persistência proposta (migration 0009)

- `admin_mfa_credentials`: identidade administrativa, segredo cifrado, instante de ativação, último passo TOTP consumido e metadados mínimos.
- `admin_mfa_recovery_codes`: hash do código, identidade/credencial associada, instante de consumo e índice único do hash.
- Restrições e índices impedem múltiplas credenciais ativas para a mesma identidade e duplicação de códigos.
- A role de runtime administrativa recebe apenas os privilégios estritamente necessários; a role pública não recebe nenhum privilégio nessas tabelas.
- A chave de cifragem nunca é gravada em migration, tabela ou arquivo versionado.

## Testes de aceitação obrigatórios

1. Login com senha correta sem TOTP: 401 e nenhuma sessão.
2. Login com TOTP inválido/expirado: 401 e nenhuma sessão.
3. Login com TOTP válido: uma sessão persistida e JWT emitido.
4. Reutilização do mesmo passo TOTP: rejeitada.
5. Código de recuperação válido: aceito uma única vez.
6. Duas requisições concorrentes com o mesmo código de recuperação: no máximo uma aceita.
7. Segredo cifrado não aparece em texto claro no banco.
8. Chave ausente/incorreta em produção: serviço administrativo falha fechado, sem login password-only.
9. Falha de auditoria/transação: não emitir token nem manter sessão parcial.
10. A API pública não recebe variáveis, rotas ou dependências MFA.

## Sequência de entrega

1. Adicionar dependências TOTP/criptografia e validação de configuração.
2. Criar migration 0009 e modelos/índices.
3. Criar comando operacional de provisionamento com saída local restrita.
4. Alterar login para exigir TOTP ou recovery code antes de `create_token`.
5. Implementar consumo atômico de passo/código e auditoria de falhas.
6. Criar testes unitários, de API, concorrência e integração PostgreSQL.
7. Atualizar `.env.example`, Compose, CI e documentação de recuperação/rotação.
8. Exigir CI verde antes de considerar MFA concluída.

## Fora do escopo desta etapa

- Implementação de painel administrativo ou login no site público.
- Provisionamento OCI, publicação de buckets, DNS, TLS ou deploy.
- Aplicação de migrations no Neon principal.
- Merge do PR #40.

