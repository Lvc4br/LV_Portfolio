# API temporária na Vercel

## Objetivo

Hospedar temporariamente a API pública FastAPI como Vercel Function até a migração planejada para Oracle Cloud Infrastructure (OCI). A API administrativa não é importada nem exposta por este entrypoint.

## Entry point

- `api/index.py` exporta somente `backend.app.main:app`.
- `requirements.txt` contém apenas dependências necessárias à API pública.
- `.python-version` fixa Python 3.12.
- Em Vercel Functions, o pool SQLAlchemy é limitado a uma conexão por instância para reduzir pressão sobre o limite de conexões do Neon.

## Variáveis necessárias antes do deploy

Configurar como secrets no projeto Vercel, sem versioná-las:

- `APP_ENV=production`
- `DATABASE_URL`: connection string PostgreSQL da role `portfolio_public`, preferencialmente endpoint pooled do Neon.
- `CORS_ORIGINS`: origens HTTPS exatas do site público.
- `RATE_LIMIT_STORAGE_URI`: URI `rediss://` de Redis compartilhado; não usar `memory://` em produção.
- `VITE_API_BASE_URL`: origem HTTPS do próprio site Vercel, sem caminho.
- `VITE_API_DEPLOYMENT_LABEL=AMBIENTE TEMPORÁRIO · VERCEL`

O deploy deve permanecer bloqueado até que as variáveis sejam configuradas e verificadas. Não usar a URL de owner/admin/migration do Neon na API pública.

## Segurança e limites

- Não publicar a API administrativa neste projeto/entrypoint.
- Não executar migrations no Neon durante o deploy.
- Não desativar o rate limit para contornar ausência de Redis.
- Não incluir credenciais no frontend, `VITE_*` ou Git.
- A tag temporária só aparece quando `VITE_API_BASE_URL` está configurada.
- Antes do cutover para OCI, validar `/health`, `/ready`, catálogo público, submissão de contato, CORS, rate limit e logs; depois trocar `VITE_API_BASE_URL` e remover a tag temporária.

## Estado

Preparação de código concluída; publicação depende de configuração segura das variáveis de ambiente e validação de build/runtime no projeto Vercel.
