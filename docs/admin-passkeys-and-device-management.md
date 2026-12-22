# Passkeys e gerenciamento de dispositivos — área administrativa

## Objetivo

Adicionar login rápido por biometria/chave de acesso e uma central de dispositivos e sessões, sem enfraquecer o MFA existente nem expor dados biométricos.

## Experiência de autenticação

1. O primeiro acesso continua usando usuário + senha + TOTP (ou código de recuperação).
2. Depois de o MFA estar ativo e uma sessão autenticada existir, o administrador pode registrar uma Passkey no dispositivo atual. A operação exige reautenticação recente com senha + TOTP; não aceitar apenas uma sessão antiga como prova de identidade.
3. Nos acessos seguintes, a tela oferece “Entrar com Passkey”. O servidor emite um desafio WebAuthn de uso único, com validade curta, vinculado à tentativa e consumido atomicamente.
4. A verificação exige origem/RP ID corretos, desafio correspondente, assinatura válida, credencial ativa e user verification (UV) obrigatória. O autenticador local pode usar impressão digital, reconhecimento facial ou PIN do sistema, conforme o dispositivo.
5. Se a Passkey não estiver disponível, o login tradicional com senha + TOTP/recuperação continua disponível. A perda de um dispositivo não bloqueia a conta enquanto houver outro método de recuperação válido.
6. A ativação de MFA, rotação de credenciais e eventos de segurança críticos podem revogar sessões conforme a política existente.

A biometria nunca é enviada nem armazenada pela aplicação. O servidor guarda apenas a chave pública, identificador da credencial, contador/estado de uso e metadados técnicos mínimos exigidos pelo WebAuthn.

## Central “Dispositivos e sessões”

A área de segurança deve apresentar duas listas relacionadas:

### Passkeys registradas
- Nome editável pelo administrador (ex.: “Notebook pessoal”, “Desktop”).
- Tipo de autenticador e transporte, quando informados pelo navegador.
- Data de registro e último uso.
- Estado ativo/revogado.
- Ação para renomear e remover uma Passkey, com confirmação e reautenticação.

### Sessões conectadas
- Dispositivo/navegador aproximado, derivado de User-Agent com tamanho limitado.
- Criada em, último uso, expiração e estado.
- Indicador da sessão atual.
- Ação para encerrar uma sessão específica ou todas as outras sessões.
- Encerrar sessão também revoga o token persistido no servidor; não é apenas apagar dados locais.

Não armazenar IP bruto por padrão. Se uma chave de correlação antifraude for necessária, usar HMAC com segredo separado e prazo de retenção definido. Não usar fingerprinting invasivo.

## Modelo de dados proposto

- admin_webauthn_credentials: subject, credential_id único, public_key, sign_count, transports limitados, nome do dispositivo, created_at, last_used_at, revoked_at.
- admin_webauthn_challenges: challenge_digest, purpose (registration/authentication), tentativa/sessão vinculada quando aplicável, created_at, expires_at, consumed_at. Desafios devem ser aleatórios, curtos, de uso único e consumidos atomicamente.
- Evoluir admin_sessions com device_label/user_agent limitados e auth_method (password_totp ou passkey), sem armazenar bearer token, segredo de autenticador ou dados biométricos.

A implementação deve usar uma biblioteca WebAuthn mantida e validada no backend, revisar suporte a credenciais sincronizadas e autenticação multi-device, e incluir migrations Alembic próprias. Não reutilizar nem alterar as tabelas de MFA TOTP para armazenar Passkeys.

## Endpoints propostos

- POST /api/v1/admin/passkeys/registration/options
- POST /api/v1/admin/passkeys/registration/verify
- GET /api/v1/admin/passkeys
- PATCH /api/v1/admin/passkeys/{passkey_id} (renomear)
- DELETE /api/v1/admin/passkeys/{passkey_id} (revogar)
- POST /api/v1/admin/passkeys/authentication/options
- POST /api/v1/admin/passkeys/authentication/verify
- GET /api/v1/admin/sessions
- DELETE /api/v1/admin/sessions/{session_id}
- POST /api/v1/admin/sessions/revoke-others

Todas as rotas administrativas exigem autenticação adequada, rate limit, auditoria e validação estrita. As rotas de login Passkey são públicas apenas no sentido de não exigir sessão prévia; devem ter rate limit, desafios de uso único e resposta genérica contra enumeração de credenciais.

## Requisitos de segurança e testes

- WebAuthn em HTTPS, RP ID/origin fixos por ambiente e sem aceitar origem enviada livremente pelo cliente.
- User verification obrigatória; validar challenge, origin, RP ID hash, tipo de operação, assinatura e estado da credencial.
- Desafios armazenados de forma segura, expiração curta, consumo atômico e proteção contra replay.
- Rate limit para opções/verificação e falhas genéricas sem revelar se uma credencial existe.
- Registrar auditoria para criação, uso relevante, renomeação, revogação e falhas de autenticação sem persistir respostas WebAuthn sensíveis.
- Revogar uma Passkey não deve encerrar silenciosamente outras Passkeys; impedir remoção do último método forte sem reautenticação e método alternativo confirmado.
- Cobrir replay, challenge expirado, origin/RP incorretos, assinatura inválida, user verification ausente, credencial revogada, concorrência de consumo, rate limit, logout e revogação de sessão.
- UI deve explicar que biometria/PIN são tratados pelo sistema operacional/navegador e podem variar por dispositivo.

## Estado da implementação na branch de trabalho

Implementado na PR #317, ainda em draft e sem ativação produtiva:

- Backend WebAuthn com geração e verificação de desafios de registro e autenticação.
- Registro exige sessão administrativa, senha e novo TOTP; autenticação exige user verification, desafio de uso único, assinatura, RP ID/origin e user handle opaco e aleatório correspondente.
- Passkeys armazenam apenas chave pública, ID da credencial, contador, identificador opaco do usuário, metadados limitados e estado de revogação. Nenhuma biometria é recebida ou persistida.
- Login por Passkey cria uma sessão administrativa normal, com método de autenticação identificado.
- API de listagem/renomeação/revogação de Passkeys e listagem/revogação de sessões, incluindo encerramento de todas as outras sessões.
- Interface administrativa com botão de login Passkey e seção “Segurança e dispositivos”.
- Migration `0012_admin_passkeys_and_devices`, dependência `webauthn>=3.1.0,<4` e testes de fronteira/controle de acesso adicionados.

Pendências de validação e rollout:
- Aguardar CI e corrigir qualquer falha reportada.
- Fazer revisão de segurança do fluxo WebAuthn e testes reais em navegadores/dispositivos diferentes.
- Aplicar migration somente após backup/restauração verificados e autorização explícita; a migration ainda não foi aplicada no Neon principal.
- Configurar a origem administrativa exata. O módulo WebAuthn exige uma única origem configurada em `CORS_ORIGINS` para derivar RP ID/origin; múltiplas origens desabilitam o fluxo de Passkey até configuração explícita.
- Nenhuma credencial, segredo, configuração Vercel ou produção foi alterada.
