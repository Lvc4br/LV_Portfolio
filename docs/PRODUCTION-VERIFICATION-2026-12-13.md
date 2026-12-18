# Verificação de publicação — 13/12/2026

## Resultado

A publicação oficial do portfólio no Vercel foi confirmada como **READY em Production** no SHA registrado nesta fotografia. A branch `main` pode avançar separadamente; consulte a atualização de continuidade no fim deste documento para comparar os SHAs.

- Projeto Vercel: `luca-toniolo`
- Domínio oficial: https://luca-toniolo.vercel.app
- Deployment ID atual: `dpl_8VXp1w3W7Z6T7EDnJk2v96AVoa2r`
- Deployment URL: `luca-toniolo-mgu3ra8ik-etec-estudantes.vercel.app`
- Target: `production`
- Estado: `READY`
- Alias confirmado: `luca-toniolo.vercel.app`
- Commit publicado: `76a0efe9f94ef0699ad771d832eeafd624130860`
- Branch: `main`
- Commit message: `docs: atualizar continuidade após catálogo completo`
- A publicação atual inclui o merge da PR #121 (catálogo completo) e a atualização documental da PR #122.

## CI e publicação alternativa

- GitHub Actions CI #1194: sucesso no SHA atual da main (`76a0efe9f94ef0699ad771d832eeafd624130860`).
- GitHub Pages workflow #129: build, validação e upload do artefato passaram; o job de deploy ficou em `syncing_files` até atingir o timeout de 10 minutos e o próprio action cancelou a publicação. Não considerar Pages atualizado para esse SHA.
- O workflow #128 concluiu deploy para o SHA anterior `45f90a0e8b8881f3d5357606b236649eb1fad92a`. Pages continua como canal alternativo/legado, não como domínio oficial.
- Nenhum ajuste de billing ou tentativa de contornar o timeout foi feito.

## Limites desta confirmação

O estado READY e o alias confirmam a publicação no Vercel, mas **não equivalem a QA funcional ou visual**. A tentativa de abrir o domínio pelo leitor web disponível não conseguiu carregar a página; portanto, não foi possível verificar visualmente o site, console, navegação, formulários ou renderização 3D.

Permanecem pendentes:
- QA manual em navegador desktop e mobile, incluindo larguras pequenas e grandes.
- Smoke tests de rotas diretas, filtros, tema, navegação por teclado e foco.
- Testar `prefers-reduced-motion` e fallback quando WebGL não está disponível.
- Validar o GLB canônico `assets/cubo.glb` no viewer real, não apenas sua validação estrutural e parse automatizado.
- Testar o formulário de contato em ambiente publicado e confirmar os estados de sucesso/falha.
- Verificar title, description, canonical, Open Graph, robots, sitemap, console e links externos.

A validação HTTP anterior das 33 rotas e do fallback dinâmico foi feita no deployment Production associado ao SHA `45f90a0e8b8881f3d5357606b236649eb1fad92a`. O SHA atual `76a0efe9...` contém somente atualização documental após esse código; o CI da main passou, mas a lista de 33 rotas não foi reexecutada individualmente neste deployment.

## Backend e escopo da V1.0.0

A publicação do frontend não altera o estado do backend. A fundação FastAPI permanece sem implantação em produção; OCI, Object Storage, painel administrativo privado e o fluxo ponta a ponta de upload/publicação de GLB não foram validados. Migrations 0004–0009 já tiveram validações isoladas descritas na documentação; a migration `0010_project_catalog_content` também passou pelo CI SQLite/PostgreSQL da PR #121. Nenhuma das migrations pendentes foi aplicada ao Neon principal. Backup/restore, rollback e autorização explícita continuam obrigatórios antes de qualquer aplicação no banco principal.

Nenhuma migration, provisionamento pago, alteração de billing ou deploy de backend foi executado nesta verificação.

## Conclusão

**Frontend publicado em Production e CI verde; V1.0.0 ainda não deve ser declarada concluída.** A liberação final depende do QA manual/funcional e da decisão explícita sobre o escopo de backend/admin.

## Atualização de continuidade — 13/12/2026 (PR #121 e #122)

- PR #121 integrou o contrato completo do catálogo e migration `0010_project_catalog_content`; CI frontend e backend passou, incluindo PostgreSQL, grants, downgrade/reapply e Docker. A migration foi validada em bancos isolados, não no Neon principal.
- PR #122 atualizou o relatório de continuidade. O deployment Production atual está READY no SHA `76a0efe9f94ef0699ad771d832eeafd624130860`.
- PR #123 foi integrada no merge `702c87ade1763222ea3b5a0dabb3f1c76ec4ac1d`. CI da PR #1200 e CI pós-merge da main #1201 passaram. Os testes cobrem rota dinâmica, title/canonical/sitemap, rejeição de slug/área inválidos e fallback quando a API retorna HTTP 503. O script de pré-renderização aceita `PRERENDER_DIST_DIR` opcional para isolamento dos testes; o default continua `dist`.
- GitHub Pages #129 e #131: build/validação/upload aprovados, mas deploy falhou no serviço externo durante sincronização; #129 atingiu timeout de 10 minutos e #131 retornou `Deployment failed, try again later` também no rerun. O SHA `702c87a` não foi publicado no Pages.
- QA visual real e implantação do backend permanecem pendentes. Não aplicar migrations nem provisionar recursos pagos sem autorização.


## Atualização de verificação — pós-PR #123 (13/12/2026)

- Main atual: `702c87ade1763222ea3b5a0dabb3f1c76ec4ac1d`; CI pós-merge #1201 concluído com sucesso.
- Vercel Production consultado após o merge: ainda READY no SHA `9061335a061a1d8f3eed5ae5404c6d5b390f5609` (PR #124), sem deployment Production confirmado para o SHA `702c87a`. A PR #123 altera testes e isolamento do diretório de build, mantendo o comportamento padrão `dist`.
- Smoke HTTP manual no domínio oficial: `/`, `/work/3d/atem-mini-pro`, `/work/code/__dynamic-catalog-fallback__`, `/academic`, `/academic/tcc`, `/experience`, `/lab` e `/models/inbox/gameboy.glb` responderam HTTP 200. O modelo respondeu com `Content-Type: model/gltf-binary`; a página ATEM manteve título específico.
- GitHub Pages workflow #131: build, validação e upload passaram; o deploy falhou após entrar em `syncing_files`, com mensagem do serviço `Deployment failed, try again later`. O rerun do job (attempt 2) também falhou imediatamente após criar a deployment, com a mesma mensagem. Não foram feitos retries adicionais; o serviço de Pages precisa ser reavaliado em execução posterior.
- Verificação HTTP adicional no mesmo domínio: aliases `/3d`, `/programacao`, `/work/ux-ui`, `/sitemap.xml` e `/robots.txt` responderam HTTP 200; rota aleatória desconhecida respondeu HTTP 404. O sitemap contém 33 URLs, incluindo `/academic`; não contém o placeholder de teste dinâmico.
- Os checks acima são CI e HTTP; não representam QA visual, teste WebGL real ou acessibilidade manual.

## Atualização de continuidade — estado confirmado após PR #125 (13/12/2026)

- Branch `main`: `0d723b1ab6ac9853efdac3b8b9b68511fdb3c7fd` (merge squash da PR #125).
- GitHub Actions CI da main: run #1205, concluído com sucesso.
- GitHub Pages: workflow #132 concluiu build, validação, build de subpath e upload do artefato; o job de publicação falhou com `Deployment failed, try again later`. A tentativa adicional do job de deploy do workflow #131 também falhou com a mesma resposta. Não repetir retries enquanto o serviço externo estiver instável; Pages é canal alternativo, não o domínio oficial.
- Vercel Production: deployment `dpl_h8bnEsh15R7i6w5vRwpPkc4HyYoA`, estado `READY`, alias `luca-toniolo.vercel.app`, SHA publicado `9061335a061a1d8f3eed5ae5404c6d5b390f5609`. Portanto, Production **não está no mesmo SHA da main**; os commits #123 e #125 posteriores foram integrados à main, mas não há deployment Production confirmado para eles.
- O domínio oficial foi novamente consultado: a página inicial respondeu HTTP 200 e entregou HTML com idioma `pt-BR`, title, description, canonical, Open Graph e assets versionados. A inspeção é HTTP/HTML, não QA visual ou execução interativa no navegador.
- A consulta de erros de runtime do Vercel nas últimas 24 horas não retornou erros agrupados. Isso não substitui monitoramento contínuo nem teste funcional.
- Smoke HTTP anterior: 33 URLs no sitemap; páginas e aliases verificados responderam 200; rota desconhecida respondeu 404; o GLB canônico foi servido com `model/gltf-binary`. Esses checks não comprovam renderização WebGL real.

### Bloqueadores V1.0.0 ainda abertos

- QA real em navegador desktop/mobile: layout, teclado/foco, reduced motion, fallback WebGL, console e carregamento/renderização do GLB.
- Backend FastAPI sem deployment operacional confirmado; OCI VM, rede, DNS, TLS, Nginx e Object Storage ainda precisam de inventário/provisionamento aprovado.
- Migrations `0004`–`0010` validadas em ambientes isolados de CI, mas não aplicadas ao Neon principal. Backup verificável, ensaio de restore, revisão de grants e autorização explícita continuam obrigatórios.
- Fluxo real de upload privado, ativação, publicação e carregamento Three.js do GLB ainda não foi validado com OCI.
- Painel administrativo privado, MFA provisionado, retenção/exclusão de mensagens e runbooks de backup/restore/rollback ainda não foram aceitos operacionalmente.

Nenhuma migration, provisionamento de infraestrutura, mudança de billing ou deployment Production foi executado nesta atualização documental.


## Production verification addendum — 13/12/2026

- Main SHA: `c5a754dc5dfb19b90aa25002a29ae9906f7140ab`. Frontend CI #1225, Backend CI #669 and GitHub Pages #140 passed on this SHA.
- Production deployment READY: `dpl_BcLBiwVBzxSb5HzVo9TT4dMzAcg8` from SHA `87e5736f46165eb04a4018f7fb381454e3f292e3`. The only commit difference to main is the workflow_dispatch addition in `.github/workflows/backend-ci.yml`, not application code.
- HTTP verification: 33/33 sitemap URLs returned 200; root, robots, sitemap, legacy aliases, dynamic catalog fallback and public Gameboy GLB returned 200; unknown route returned 404. GLB content type: `model/gltf-binary`.
- Root title, description, canonical and Open Graph/Twitter metadata are present. No browser visual/WebGL QA is claimed.
- The cube fixture `assets/cubo.glb` is imported through Vite `?url`; do not test it as a fixed `/assets/cubo.glb` URL (that literal path returns 404). Verify the Vite-generated model reference in a real browser before marking 3D acceptance PASS.


## Current verification state — 13/12/2026 (supersedes earlier snapshots)

- Current `main`: `5983ece92f603b7e664f1d02090bfddecc7dd0e4`. CI pós-merge #49173584234 e GitHub Pages #49173584184 passaram.
- Vercel Production READY: `dpl_3UhmuBj2TFdJyDwozaxomy5vTCRF`, URL oficial `https://luca-toniolo.vercel.app`, source SHA `09c6fad1a3f9f799fb7779a9d5284510f7c82be2`. Diff até main: somente documentação, workflow de smoke, script/testes e npm script; nenhuma alteração no bundle/componentes da aplicação.
- HTTP smoke manual: 33/33 URLs do sitemap, raiz, robots, sitemap, aliases `/3d`, `/programacao`, `/work/ux-ui`, fallback dinâmico e GLB público retornaram 200; rota inexistente retornou 404. O GLB respondeu `model/gltf-binary`.
- PR #137 adicionou testes locais do smoke; PR #138 adicionou tratamento de timeout/falha de rede; PR #139 adicionou `npm run smoke:production`; PR #140 conectou o workflow ao evento `deployment_status` de Production, mantendo schedule diário e dispatch manual. CI e Pages pós-merge #140 passaram.
- Não foi observada ainda uma execução disparada por um deployment_status real do Vercel; a execução automática pós-deploy depende de o provedor emitir esse evento no repositório.
- QA visual/browser/WebGL não foi realizado. `VITE_API_BASE_URL` continua ausente no Vercel Production; backend não conectado. Neon `main` está arquivada e compute suspenso; nenhuma reativação ou migration foi feita.
- `main` continua sem proteção. OCI/Object Storage, MFA/admin e fluxo GLB real não foram validados. Nenhum deploy backend, migration, secret, billing ou infraestrutura foi alterado.


## Latest verification — 13/12/2026 (after PR #145)

- Current main: `42dd770e9caf4fd0bd6156c4895f4a4549f12e3b`; Frontend CI #49176323431, Backend CI #49176323427 and Pages #49176323390 passed.
- Production deployment READY: `dpl_DFuFrhnHn9WmrJEYwoiEiApQRxBF`, source SHA `aa897d544b653f702a87813ffe2b7549eb4d5598`. Diff to main consists only of backend code/dependencies, workflow and docs; no frontend runtime changes.
- The production deployment smoke event after PR #144 completed successfully with 44/44 checks. Cross-origin redirects are blocked by the smoke script.
- Backend CI evidence after PR #145: 90 passed/2 skipped SQLite; 92 passed PostgreSQL; migrations 0001–0010 upgrade/downgrade/reapply and Alembic check passed; non-root Docker image build passed; pip-audit reported no known vulnerabilities; pytest warnings-as-errors passed.
- No backend deployment, Neon migration, OCI provisioning, secrets, billing or infrastructure changes were made. Neon branch remains archived/compute suspended; `VITE_API_BASE_URL` absent. Browser visual/WebGL QA remains unperformed.

> **Atualização posterior — 18/12/2026:** o modelo GLB do Playdate citado neste registro histórico foi removido do repositório por corrupção. A referência documenta uma verificação anterior e não representa disponibilidade atual. O visualizador permanece com um cubo procedural de teste até a reexportação e validação de um novo modelo.
