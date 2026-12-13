# Relatório de continuidade — LV_Portfolio

**Data:** 13/12/2026  
**Base auditada:** `main` em `abf4e92279c8ee8cb7661bb720145fb1e5ae5307`  
**Escopo:** estado pós-catálogo de 22 projetos, triagem de pull requests antigas e publicação.

## Estado confirmado

- A PR #105 foi integrada na `main`; o catálogo contém 22 projetos e inclui os projetos recentes do ecossistema pessoal e do Lab Técnico ETEC.
- CI da PR #105 e CI de `main` passaram; o workflow de publicação GitHub Pages também concluiu com sucesso.
- GitHub Pages: https://lvc4br.github.io/LV_Portfolio/
- Domínio oficial: https://luca-toniolo.vercel.app/
- O deployment Production do Vercel continua apontando para o commit anterior `1ce7f068e0adb51dffcdc0493f0d2928e12d4186`. A resposta HTTP 200 não significa conteúdo atualizado: o bundle verificado ainda não contém os projetos Engineering Platform, Portal CPS Web e NSA 2.0.
- A tentativa de deploy Production foi bloqueada pelo limite diário da API gratuita (HTTP 402, `api-deployments-free-per-day`). Não houve upgrade, cobrança, alteração de domínio ou tentativa de contornar o limite.
- Backend FastAPI não está implantado em produção; `VITE_API_BASE_URL` não está configurada no projeto Vercel. Nenhuma migration foi aplicada no Neon nesta continuidade.
- QA visual real em desktop/mobile, WebGL, teclado, reduced motion e rotas continua pendente. Não declarar V1.0.0 concluída.

## Triagem de pull requests ainda abertas

| PR | Tema | Situação verificada | Próxima ação segura |
|---|---|---|---|
| [#62](https://github.com/Lvc4br/LV_Portfolio/pull/62) | Enquadramento do viewer GLB em telas verticais | O código de `getCameraFitDistance` e o ajuste de resize ainda não estão na `main`. O check de build da branch passou em 06/12, mas a base da PR é anterior ao catálogo atual. | Portar a correção para uma branch nova baseada na `main`, revisar os limites de zoom e executar CI completo no novo HEAD antes do merge. |
| [#74](https://github.com/Lvc4br/LV_Portfolio/pull/74) | Formulários de Issues | Preview Vercel passou; o conteúdo não aparece na árvore `.github/ISSUE_TEMPLATE` da `main`. A branch está baseada em revisão anterior. | Reaplicar os três formulários e `config.yml` em branch atual, validar YAML e verificar a prévia antes de integrar. |
| [#60](https://github.com/Lvc4br/LV_Portfolio/pull/60) | Dependências de desenvolvimento | Build GitHub Actions e Preview passaram no SHA da PR em 12/12; a branch é anterior à atualização do catálogo. | Atualizar/recriar a proposta sobre a `main` atual, revisar lockfile e avisos de auditoria e exigir CI completo no HEAD atualizado. |
| [#57](https://github.com/Lvc4br/LV_Portfolio/pull/57) | `hashicorp/setup-terraform@v4` | Mudança pontual para v4; branch antiga. | Conferir runtime Node 24 e todos os workflows que usam Terraform antes de reaplicar. |
| [#56](https://github.com/Lvc4br/LV_Portfolio/pull/56) | `actions/setup-python@v7` | Mudança pontual para v7; branch antiga. | Conferir compatibilidade com Python 3.12 e workflows backend/OCI; revalidar CI. |
| [#8](https://github.com/Lvc4br/LV_Portfolio/pull/8) | Fundação multipágina | PR antiga de novembro; seu escopo está amplamente incorporado nas etapas consolidadas e na `main`. | Comparar os arquivos restantes e fechar como supersedida somente após confirmar que não há mudanças únicas úteis. |

**Importante:** checks verdes em commits antigos não aprovam automaticamente uma branch atualizada. Nenhuma dessas PRs foi mesclada nesta triagem.

## Bloqueadores de V1.0.0

1. Atualizar o Production do Vercel para o SHA atual, após a janela do limite diário, sem upgrade ou cobrança não autorizados.
2. Executar smoke tests e QA visual real do domínio oficial.
3. Implantar e validar backend/API em infraestrutura aprovada; configurar a URL pública de API sem expor segredos.
4. Rever e testar migrations 0004–0009 em ambiente isolado, com backup/restore e rollback comprovados; não aplicar no Neon principal sem autorização específica.
5. Completar painel administrativo privado com MFA, auditoria e controles de sessão.
6. Completar fluxo GLB de ingestão, versionamento, permissões e publicação, validando o cubo canônico ponta a ponta.
7. Validar retenção/exclusão de mensagens, anti-abuso, logs, backups e operação.
8. Fazer QA desktop/mobile, teclado, leitor de tela básico, reduced motion e fallback WebGL.

## Próxima sequência técnica recomendada

1. Portar a correção responsiva do viewer da PR #62 para uma branch baseada na `main` atual e executar CI completo.
2. Atualizar a PR de dependências #60 sobre a base atual e revisar a auditoria.
3. Reaplicar os formulários de Issues da PR #74 e validar YAML.
4. Revisar as atualizações de Actions #56/#57.
5. Fazer QA manual e registrar evidências antes de marcar qualquer gate visual como concluído.
6. Reavaliar o deploy Vercel depois que o limite diário expirar.

## Restrições mantidas

- React 19 + Vite + Three.js direto + Vitest; sem React Three Fiber, Drei ou Tailwind.
- Preservar `threeViewerEngine.js`; animações somente GSAP e `@gsap/react`, respeitando `prefers-reduced-motion`.
- Não aplicar migrations em produção, provisionar infraestrutura paga, habilitar cobranças ou alterar billing sem autorização específica.
- Não considerar Preview como Production, CI como QA visual, nem um HTTP 200 de versão antiga como publicação atualizada.
