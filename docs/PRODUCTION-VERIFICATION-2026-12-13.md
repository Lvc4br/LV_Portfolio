# Verificação de publicação — 13/12/2026

## Resultado

A publicação oficial do portfólio no Vercel foi confirmada como **READY em Production** e está associada ao mesmo commit atualmente presente na branch `main`.

- Projeto Vercel: `luca-toniolo`
- Domínio oficial: https://luca-toniolo.vercel.app
- Deployment ID: `dpl_3CUGe9QayzRXqR9AvFoaGxq3tTPf`
- Deployment URL: `luca-toniolo-rcqf8apc7-etec-estudantes.vercel.app`
- Target: `production`
- Estado: `READY`
- Alias confirmado: `luca-toniolo.vercel.app`
- Commit publicado: `0b64ced626a9fd833cedd414ba3ccd1f47a3c839`
- Branch: `main`
- Commit message: `fix(nav): restaurar foco ao fechar menu com Escape`

## CI e publicação alternativa

- GitHub Actions CI #1173: sucesso no mesmo SHA da main.
  https://github.com/Lvc4br/LV_Portfolio/actions/runs/49131397632
- GitHub Pages workflow #122: build e deploy concluídos com sucesso. Pages permanece como fluxo alternativo/legado, não como domínio oficial.

## Limites desta confirmação

O estado READY e o alias confirmam a publicação no Vercel, mas **não equivalem a QA funcional ou visual**. A tentativa de abrir o domínio pelo leitor web disponível não conseguiu carregar a página; portanto, não foi possível verificar visualmente o site, console, navegação, formulários ou renderização 3D.

Permanecem pendentes:
- QA manual em navegador desktop e mobile, incluindo larguras pequenas e grandes.
- Smoke tests de rotas diretas, filtros, tema, navegação por teclado e foco.
- Testar `prefers-reduced-motion` e fallback quando WebGL não está disponível.
- Validar o GLB canônico `assets/cubo.glb` no viewer real, não apenas sua validação estrutural e parse automatizado.
- Testar o formulário de contato em ambiente publicado e confirmar os estados de sucesso/falha.
- Verificar title, description, canonical, Open Graph, robots, sitemap, console e links externos.

## Backend e escopo da V1.0.0

A publicação do frontend não altera o estado do backend. A fundação FastAPI permanece sem implantação em produção; OCI, Object Storage, painel administrativo privado e o fluxo ponta a ponta de upload/publicação de GLB não foram validados. Migrations 0004–0009 continuam sujeitas a revisão, backup/restore, rollback e autorização explícita antes de qualquer aplicação no banco principal.

Nenhuma migration, provisionamento pago, alteração de billing ou deploy de backend foi executado nesta verificação.

## Conclusão

**Frontend publicado em Production e CI verde; V1.0.0 ainda não deve ser declarada concluída.** A liberação final depende do QA manual/funcional e da decisão explícita sobre o escopo de backend/admin.