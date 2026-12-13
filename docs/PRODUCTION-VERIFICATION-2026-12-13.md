# Verificação de publicação — 13/12/2026

## Resultado

A publicação oficial do portfólio no Vercel foi confirmada como **READY em Production** e está associada ao mesmo commit atualmente presente na branch `main`.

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
- PR #123 adiciona testes de regressão da pré-renderização remota. A primeira execução encontrou incompatibilidade entre `import.meta.url` e o ambiente jsdom; foi corrigida usando caminho absoluto derivado de `process.cwd()`. A nova execução de CI está pendente.
- GitHub Pages #129: build e upload aprovados, deploy cancelado por timeout do action enquanto sincronizava arquivos; não há confirmação de publicação desse SHA.
- QA visual real e implantação do backend permanecem pendentes. Não aplicar migrations nem provisionar recursos pagos sem autorização.
