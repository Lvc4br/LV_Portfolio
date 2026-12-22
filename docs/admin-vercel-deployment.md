# Implantação do painel administrativo — Vercel + Neon

> **Fonte normativa:** [ADR 001 — Hospedagem Vercel + Neon](adr/001-admin-hosting-vercel-neon.md). Este runbook substitui as instruções históricas de host privado/SSH que ainda possam aparecer em documentos antigos. A arquitetura-alvo está aceita, mas **produção continua bloqueada** até todos os gates abaixo serem aprovados.

## Arquitetura vigente

- Projeto Vercel dedicado: `luca-toniolo-admin-ui`, com UI e FastAPI no mesmo domínio/origem.
- Neon PostgreSQL com role de runtime de privilégio mínimo; credenciais de migration separadas.
- Vercel SSO obrigatório em todos os deployments, aliases e rotas. SSO é uma camada adicional, nunca substitui senha + TOTP/recovery.
- O site público não incorpora o painel, endpoints administrativos nem segredos.
- Uploads de modelos permanecem desabilitados na Vercel até haver object storage durável validado.

## Estado conhecido na revisão de 22/12/2026

- A PR [#317](https://github.com/Lvc4br/LV_Portfolio/pull/317) permanece aberta em draft; não foi feito merge.
- Commit mais recente verificado antes desta atualização documental: `962ef1fb26c9fa41576308b0a99e6e683b76493c`.
- CI passou no commit mais recente: [run 51115526519](https://github.com/Lvc4br/LV_Portfolio/actions/runs/51115526519). O build, lint, testes, auditoria, isolamento do painel no build público e testes de migração PostgreSQL concluíram com sucesso.
- Backend CI passou no commit mais recente: [run 51115526448](https://github.com/Lvc4br/LV_Portfolio/actions/runs/51115526448). Os testes de API com PostgreSQL, grants de runtime, migrações, auditoria de dependências, container administrativo e Docker Compose concluíram com sucesso.
- O projeto Vercel está com `live: false`, SSO habilitado para todos os deployments (`deploymentType: all`) e sem variáveis de ambiente configuradas (`envs: []`, `hiddenProductionEnvCount: 0`).
- A listagem de domínios confirmou apenas `luca-toniolo-admin-ui.vercel.app` como domínio anexado/verificado. Outros nomes que aparecem no resumo do projeto não foram confirmados na listagem de domínios; não os tratar como aliases ativos.
- O deployment mais recente inspecionado (`dpl_5cbSMNQHjGoQzdkKXFMdfjCBXzE4`, commit `962ef1f`) está `READY`, mas é preview (`target: null`) e o log registra `entrypoint: .`, `npm run build` e `vite build` do portfólio público. **Não é um preview válido da aplicação administrativa.**
- `backend/pyproject.toml` define `app.admin_main:app` e `backend/vercel.json` configura `app/admin_main.py`; essa configuração de função é coerente. O bloqueio identificado é o Root Directory do projeto Vercel ainda apontar para a raiz do repositório, não uma incompatibilidade entre esses dois arquivos.
- A configuração de runtime falha fechada quando ambiente, banco ou segredos obrigatórios não atendem aos requisitos de produção. `GET /admin/config.js` fornece API same-origin, `Cache-Control: no-store` e uploads desabilitados quando executado na Vercel.
- Nenhuma variável secreta foi provisionada, nenhuma migration foi aplicada no Neon principal, nenhuma configuração do projeto Vercel foi alterada e nenhuma produção foi ativada nesta etapa.
- O smoke test de produção permanece ignorado porque o ambiente não está operacional.
## Variáveis de ambiente

Configurar diretamente no painel da Vercel ou em um secret manager aprovado. Nunca enviar valores pelo chat, commits, issues, logs ou variáveis frontend.

- `APP_ENV=production`
- `DATABASE_URL`: conexão PostgreSQL/Neon usando somente a role de runtime.
- `ADMIN_USERNAME`: identificador administrativo não padrão.
- `ADMIN_PASSWORD_HASH`: hash Argon2id; nunca senha em texto puro.
- `JWT_SECRET`: segredo independente e aleatório, com pelo menos 32 caracteres.
- `JWT_EXPIRE_MINUTES=20` (entre 5 e 60).
- `ADMIN_MFA_REQUIRED=true`.
- `ADMIN_MFA_ENCRYPTION_KEY`: chave Fernet exclusiva.
- `ADMIN_MFA_RECOVERY_PEPPER`: segredo independente, com pelo menos 32 caracteres.
- `CORS_ORIGINS`: somente origens HTTPS estritamente necessárias.
- Passkeys/WebAuthn usam a origem administrativa configurada como RP ID/origin. O fluxo atual exige exatamente uma origem em `CORS_ORIGINS`; não inclua aliases ou previews até que suporte multi-origin seja projetado e testado.

Não definir segredos administrativos em variáveis `VITE_*`, código do navegador ou build público.

### Matriz operacional das variáveis

A lista abaixo foi conferida diretamente em `backend/app/core.py`, `backend/app/admin_main.py`, `backend/app/db.py` e `backend/app/storage.py`. “Obrigatória” significa necessária para inicializar o painel em produção; não significa que deva ser configurada agora, enquanto o Root Directory ainda está incorreto.

| Variável | Classificação | Uso / regra |
|---|---|---|
| `APP_ENV` | Obrigatória, não secreta | Definir `production`. O Admin API recusa iniciar na Vercel fora de produção. |
| `DATABASE_URL` | Obrigatória, **secreta** | PostgreSQL/Neon com role de runtime de privilégio mínimo. Não usar role owner/migration. |
| `CORS_ORIGINS` | Obrigatória, não secreta | Lista explícita de origens HTTPS autorizadas. Para UI/API same-origin, usar a origem exata do domínio administrativo confirmado; não usar `*`. |
| `ADMIN_USERNAME` | Obrigatória, confidencial | Identificador administrativo não padrão; mínimo de 3 caracteres. |
| `ADMIN_PASSWORD_HASH` | Obrigatória, **secreta** | Hash Argon2id, nunca a senha em texto puro. |
| `JWT_SECRET` | Obrigatória, **secreta** | Segredo aleatório e exclusivo, mínimo de 32 caracteres; não reutilizar chave MFA. |
| `JWT_EXPIRE_MINUTES` | Opcional, não secreta | Padrão 20; produção aceita de 5 a 60 minutos. |
| `ADMIN_MFA_REQUIRED` | Obrigatória, não secreta | Deve ser `true` em produção. |
| `ADMIN_MFA_ENCRYPTION_KEY` | Obrigatória, **secreta** | Chave Fernet válida, independente do JWT; protege o segredo TOTP armazenado. |
| `ADMIN_MFA_RECOVERY_PEPPER` | Obrigatória, **secreta** | Segredo independente das outras chaves, mínimo de 32 caracteres; usado para derivar os hashes dos códigos de recuperação. |
| `MIGRATION_DATABASE_URL` | Condicional, **secreta** | Conexão direta PostgreSQL com role de migration/owner; não usar endpoint Neon pooler. Não deve ser disponibilizada ao runtime normal. |
| `MIGRATION_MODE` | Condicional, não secreta | Ativar somente no processo isolado de migration; exige `MIGRATION_DATABASE_URL`. Não manter habilitado no serviço web. |
| `OCI_STORAGE_NAMESPACE` | Opcional, não secreta | Namespace OCI para armazenamento de modelos. |
| `OCI_INGEST_BUCKET` | Opcional, não secreta | Bucket privado de ingestão; deve ser diferente do bucket público. |
| `OCI_PUBLIC_BUCKET` | Opcional, não secreta | Bucket de publicação. |
| `OCI_REGION` | Opcional, não secreta | Região OCI usada pelo SDK. |
| `OCI_PUBLIC_BASE_URL` | Opcional, não secreta | Base HTTPS usada para montar URLs públicas de objetos. |
| `MAX_MODEL_UPLOAD_BYTES` | Opcional, não secreta | Limite de upload; padrão 100 MiB. Só se aplica quando o fluxo de upload estiver habilitado. |
| `MAX_MODEL_NODES`, `MAX_MODEL_MESHES`, `MAX_MODEL_PRIMITIVES`, `MAX_MODEL_ACCESSORS`, `MAX_MODEL_ACCESSOR_ELEMENTS`, `MAX_MODEL_MATERIALS`, `MAX_MODEL_TEXTURES`, `MAX_MODEL_IMAGES`, `MAX_MODEL_BUFFER_VIEWS`, `MAX_MODEL_ANIMATIONS` | Opcionais, não secretas | Limites estruturais do GLB; os padrões estão definidos no código. Não precisam ser provisionados para o painel sem upload. |
| `VERCEL` | Automática da plataforma | Indicador gerenciado pela Vercel; não cadastrar manualmente. Ativa validações específicas e pool pequeno de conexões. |

**Não configurar Redis:** o rate limit atual é persistido no PostgreSQL, sem dependência de `REDIS_URL` ou `RATE_LIMIT_STORAGE_URI`. **Não configurar OCI ainda:** uploads permanecem desabilitados na Vercel e a autenticação OCI usa Instance Principals; as variáveis de storage só entram quando a infraestrutura durável for aprovada e testada.

**Origem CORS:** a UI obtém a URL da API a partir de `window.location.origin`; portanto, a operação normal é same-origin. Ainda assim, a validação de produção exige pelo menos uma origem HTTPS explícita. Não adicionar domínio de preview ou domínio público do portfólio por conveniência. Confirmar a origem final após corrigir a configuração do projeto e validar SSO.

**Separação de ambientes:** `DATABASE_URL` e os segredos administrativos pertencem ao runtime privado. `MIGRATION_DATABASE_URL` é restrita a uma execução administrativa isolada, com backup/restauração verificados e aprovação explícita. Nenhuma dessas variáveis deve usar prefixo `VITE_` nem ser exposta ao navegador.

## Gates obrigatórios antes da ativação

1. Revisar a matriz completa de variáveis e provisionar secrets diretamente na Vercel; conferir que nenhum segredo aparece em logs ou artefatos.
2. Confirmar grants da role Neon de runtime e separação da role de migration. Verificar backup restaurável, recuperação e rollback.
3. Não alterar o Root Directory para `backend` até que configuração, build e revisão estejam prontas.
4. Confirmar que Vercel SSO cobre domínio de produção, aliases, previews, assets estáticos, API e redirects; qualquer rota que contorne SSO bloqueia a ativação.
5. Testar startup fail-closed com configuração ausente/inválida, SQLite em produção e MFA desativado.
6. Executar E2E protegido: senha + TOTP, senha sem segundo fator rejeitada, replay TOTP rejeitado, recovery code de uso único, expiração e revogação de sessão, rate limit e auditoria.
7. Validar Passkeys em HTTPS com navegadores/dispositivos suportados: registro com reautenticação senha + TOTP, user verification obrigatória, challenge de uso único, RP ID/origin corretos, user handle, replay, revogação de credencial, login sem senha e revogação de sessões/dispositivos.
8. Confirmar que a migration `0012_admin_passkeys_and_devices` e os grants das tabelas WebAuthn foram revisados e aprovados antes de qualquer aplicação no Neon principal.
7. Verificar que o build público não contém UI, rotas ou segredos administrativos.
8. Manter upload desabilitado até configurar e testar object storage persistente.
9. Obter autorização explícita antes de deploy de produção, alteração de configuração produtiva ou migration no Neon principal.

## Não fazer

- Não desativar Vercel SSO como atalho.
- Não usar URL escondida como controle de segurança.
- Não executar migrations automaticamente no startup.
- Não reutilizar credenciais de migration no runtime.
- Não habilitar uploads em filesystem efêmero.
- Não declarar o painel operacional apenas porque o deployment está `Ready`.

A aprovação para publicar a vitrine pública não autoriza ativar o painel administrativo.