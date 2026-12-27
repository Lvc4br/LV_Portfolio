# Luca Toniolo — 3D × Code Portfolio

> Portfólio pessoal que reúne desenvolvimento de software, experiências web e trabalhos de 3D/arte digital.

<sub>React 19 · Vite 8 · JavaScript · CSS · Vitest · GitHub Pages · GitHub Actions · Oracle Cloud (planejada)</sub>

**Portfólio público:** https://lvc4br.github.io/LV_Portfolio/  
**GitHub:** https://github.com/Lvc4br

Este projeto apresenta estudos e projetos selecionados em duas frentes — **Software Development** e **Creative Technology**. As páginas identificam o escopo e o estágio de cada trabalho; galerias e protótipos não representam, por si só, sistemas comerciais completos.

[![CI](https://github.com/Lvc4br/LV_Portfolio/actions/workflows/ci.yml/badge.svg)](https://github.com/Lvc4br/LV_Portfolio/actions/workflows/ci.yml)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)

## Publicação e desenvolvimento

- **GitHub (público):** código, histórico, issues, pull requests e automações. O repositório está público por decisão do autor.
- **GitHub Pages (publicação pública):** endereço oficial atual: [abrir LV Digital Works](https://lvc4br.github.io/LV_Portfolio/). O workflow `Deploy to GitHub Pages` publica a partir da `main`.
- **Vercel:** não é o destino de publicação do frontend; o fluxo foi bloqueado e não deve ser usado para substituir o GitHub Pages.
- **Oracle Cloud Infrastructure (futura):** infraestrutura alternativa planejada; ainda não configurada.

O GitHub Pages é o destino público do frontend. O workflow de publicação executa lint, testes, build com o subpath `/LV_Portfolio/` e deploy do artefato. O Vercel não deve ser usado como destino alternativo de publicação do site.

## Arquitetura

A aplicação pública é uma SPA React/Vite com conteúdo local, publicada no GitHub Pages. O deploy #346, referente ao commit `90933725a1fe942d34bcefe593fa34132595c917`, concluiu build, validações e publicação em 26/12/2026. Isso comprova a execução bem-sucedida do workflow, mas não substitui QA visual no navegador. A fundação FastAPI está versionada; API, formulário e dashboard continuam sujeitos aos gates de runtime, segurança e validação descritos na documentação de backend.

```mermaid
flowchart TD
    A[index.html] --> B[main.jsx]
    B --> C[App.jsx / React Router]
    C --> D[Pages and components]
    D --> E[projects.js + local assets]
    D --> F[API própria de contato — pendente de publicação]
    D -. opcional .-> G[Nexo tracker]
    G --> H[POST /api/v1/collect]
```

```text
src/
├── App.jsx / main.jsx         # entrada e composição
├── components/                # layout, seções e componentes
├── data/projects.js           # catálogo e metadados
├── assets/                    # imagens dos projetos
└── lib/
    ├── analytics.js           # tracker opcional
    ├── nexo-tracker.js        # eventos no navegador
    └── analytics-path.js      # normalização de caminhos
public/
├── pizzeria-wireframes.html   # protótipo interativo
├── og-image.jpg               # imagem social
├── robots.txt / sitemap.xml   # indexação
└── models/ e videos/          # mídia dos projetos
```

## Rotas

| Caminho | Conteúdo |
|---|---|
| `/` | apresentação, destaques, habilidades, sobre e contato |
| `/work` | índice de categorias |
| `/work/3d` | galeria 3D |
| `/work/3d/:id` | detalhe de projeto 3D |
| `/work/code` | galeria de programação |
| `/work/code/:id` | detalhe de projeto de código |

Os dados de cada projeto são definidos em `src/data/projects.js`. O status da página descreve o trabalho apresentado, não a conclusão de um sistema comercial.

## Tecnologias

- React 19, React DOM, React Router 7
- Vite 8, JavaScript e CSS
- Nexo Analytics opcional
- Formulário de contato preparado para `POST /api/v1/contact`; permanece desabilitado em produção enquanto API, persistência e rate limiting não forem validados ponta a ponta. Não há fallback para Getform ou outro provedor; enquanto isso, o contato pode começar pelo LinkedIn.
- Vitest, Testing Library, jsdom e ESLint
- Sharp para otimização de imagens

## Adicionar modelos 3D e preparar o computador

- Entrada de modelos: `public/models/inbox/` (GLB/GLTF). Os arquivos não são publicados automaticamente.
- [Guia para adicionar modelos](docs/add-3d-models.md).
- Depois de clonar, use `setup-portfolio.ps1` para instalar dependências e iniciar o ambiente local.

## Executar e verificar

Requisitos: Node.js e npm.

```bash
npm install
npm run dev
npm test
npm run lint
npm run build
npm run preview
npm run optimize:images
```

O servidor Vite usa a porta `4173` e exige que ela esteja disponível. A otimização de imagens regenera assets WebP e a imagem social. O CI executa lint, testes e build, incluindo uma verificação para o subpath do GitHub Pages.

### Smoke HTTP de produção

Para conferir rotas, assets JS/CSS, `robots.txt`, sitemap, aliases e o GLB público sem executar ações de escrita:

```bash
SMOKE_BASE_URL=https://luca-toniolo.vercel.app npm run smoke:production
```

No PowerShell:

```powershell
$env:SMOKE_BASE_URL = "https://luca-toniolo.vercel.app"
npm run smoke:production
```

`SMOKE_BASE_URL` é opcional e, por padrão, aponta para o host Vercel usado pelo smoke legado da API. Esse script verifica também `/health`, `/ready` e CORS da API; **não use esse comando para validar a publicação no GitHub Pages**. `SMOKE_TIMEOUT_MS` permite ajustar o timeout por requisição (padrão: 15000 ms). O comando retorna um relatório JSON e código diferente de zero quando encontra falhas. O workflow correspondente executa diariamente e após deployments Vercel reportados como Production. Isso não substitui a verificação visual do site publicado, teclado, acessibilidade ou WebGL em navegador real.

Os testes incluem navegação por rotas, componentes, normalização de analytics, comportamento do loader com movimento reduzido e integridade do catálogo. Eles não substituem verificação visual em navegadores reais, dispositivos móveis ou teste do formulário publicado.

## Analytics

O tracker Nexo envia eventos para `POST /api/v1/collect` apenas quando `VITE_NEXO_COLLECT_URL` e `VITE_NEXO_SITE_ID` estão configuradas e as condições de execução permitem coleta. O payload não envia valores de formulário, query strings ou referenciador. Respeita Do Not Track e ignora falhas de coleta para não bloquear a interface.

**Limite de implantação:** a configuração local não ativa coleta no site publicado. Para produção, a API Nexo precisa estar acessível por HTTPS, aceitar a origem e usar armazenamento persistente. Sem as variáveis no ambiente de produção, o tracker fica inativo.

## Jornada e árvore de processos

A página [Experiência](https://lvc4br.github.io/LV_Portfolio/experience) mantém o histórico profissional separado de estudos de caso. Ela inclui uma árvore interativa do **Engineering Platform**, organizada em cinco ramificações e 17 marcos agrupados a partir de evidências do Git.

Cada marco permite consultar os commits correspondentes. A visualização oferece filtro por área e busca textual, funciona em telas menores e respeita a preferência por movimento reduzido. A contagem histórica é apresentada como fotografia da branch `main` em 14/12/2026 — não como quantidade de funcionalidades concluídas. A origem pessoal da ideia permanece sem data presumida até existir evidência documental confiável.

Fonte dos marcos: [dataset de timeline no repositório Engineering Platform](https://github.com/Lvc4br/engineering-platform/blob/main/docs/history/timeline-events.json).

## Projetos apresentados

- **3D:** ATEM Mini Pro, Playdate Console, Coca-Cola Bottle, cena planetária e estudos de laser.
- **Em desenvolvimento:** reconstrução do Coliseu e conceito de joias Constelação Floral.
- **Front-end:** Ice Cream Panda.
- **UX/UI:** protótipo de pizzaria com seis fluxos em desktop e mobile (12 wireframes); pedidos e persistência não estão implementados.
- **Acadêmico:** exercícios Java em repositório separado.

Consulte o status de cada projeto no catálogo. Galerias e wireframes são demonstrações, não prova de funcionalidades de produção.

## Estratégia de infraestrutura

| Plataforma | Papel | Estado |
|---|---|---|
| **GitHub** | Código-fonte e automações | Público (decisão do autor) |
| **GitHub Pages** | Site público do portfólio | Publicação ativa; workflow #346 concluído |
| **Vercel** | Destino anterior do frontend | Bloqueado; não usar para publicar o site |
| **Oracle Cloud** | Infraestrutura futura (Ubuntu + Nginx) | Planejada, não implantada |

`VITE_BASE_PATH` define o prefixo de publicação e `VITE_SITE_URL` define a origem canônica. O GitHub Pages usa `VITE_BASE_PATH=/LV_Portfolio/` e `VITE_SITE_URL=https://lvc4br.github.io`.

**Guia:** [docs/deployment-matrix.md](docs/deployment-matrix.md).

Não coloque credenciais em variáveis `VITE_`, pois elas são incorporadas ao bundle do navegador. O formulário não usa Getform: ele foi preparado para a API própria. Em 20/12/2026, o schema Neon da branch principal foi verificado em modo somente leitura na revisão Alembic `0011_postgres_rate_limits`. O deployment público da API e o fluxo de contato ainda não passaram por smoke HTTP ponta a ponta; `VITE_CONTACT_ENABLED=false` mantém o formulário desativado. O envio real não deve ser considerado operacional. Consulte [integração frontend/API](docs/frontend-public-api-integration.md). Para detalhes do tracker, veja [Nexo Analytics](https://github.com/Lvc4br/nexo-analytics).

**Autor:** Luca Toniolo — [GitHub](https://github.com/Lvc4br) · [LinkedIn](https://linkedin.com/in/luca-toniolo)


## Backend (API e dashboard — validação operacional pendente)

A fundação FastAPI e o entrypoint público estão integrados à `main`. O frontend publicado no GitHub Pages não implica que a API esteja operacional; o runtime, a persistência e a integração ponta a ponta precisam ser validados separadamente. O frontend mantém o formulário desativado (`VITE_CONTACT_ENABLED=false`). O rate limiting PostgreSQL depende de migrations ainda não aplicadas no banco principal. O dashboard administrativo tem interface privada em `backend/admin-ui`, servida pelo Compose somente em `127.0.0.1:8082` e encaminhada internamente à Admin API. Ainda não foi implantado em host privado; acesso futuro deve ocorrer por túnel SSH, nunca pela Vercel pública. Não use o envio de contato nem a API como operacionais até concluir os gates de runtime, banco, segurança e testes ponta a ponta. Consulte [backend README](backend/README.md), [status do MVP](docs/backend-mvp-status.md), [integração frontend/API](docs/frontend-public-api-integration.md) e [segurança de backend](backend/app/security_notes.md).

## Estado e documentação de evolução

- [Relatório de estado — 12/12/2026, após integração das etapas 0–18](docs/PROJECT-STATUS-2026-12-12.md).
- [Roadmap V1.0.0 — Issue #85](https://github.com/Lvc4br/LV_Portfolio/issues/85).

- [Arquitetura backend e roadmap](docs/architecture-backend.md).
- [Segurança do repositório e acesso de IAs](docs/repository-security-and-ai-access.md).

## Licença e direitos autorais

Este repositório e seus conteúdos originais estão sob licença proprietária — **All Rights Reserved**. Não é concedida autorização geral para copiar, modificar, distribuir, publicar ou reutilizar esses materiais sem permissão prévia por escrito, salvo materiais de terceiros que estejam sujeitos a licenças próprias e direitos previstos em lei. O acesso concedido a ferramentas ou IAs para tarefas autorizadas não constitui concessão de direitos de reutilização. Consulte o arquivo [LICENSE](LICENSE).

## Uso de IA

Este projeto foi desenvolvido com apoio de IA. O autor revisa e testa o código incorporado.

## Engineering Platform — árvore de evolução

A página **Experiência** inclui uma árvore cronológica, relações arquiteturais e um explorador dos módulos **M1–M12**. Cada módulo apresenta objetivo, escopo versionado, lacunas conhecidas e commits de referência. Os estados distinguem documentação, implementação parcial e validação; commits não são tratados como prova automática de execução ou qualidade. A base estruturada está em [`src/data/engineeringPlatformTimeline.json`](src/data/engineeringPlatformTimeline.json) e [`src/data/engineeringPlatformModules.json`](src/data/engineeringPlatformModules.json).

### Acompanhamento de conclusão M1–M12

O explorador da página **Experiência** inclui um plano de conclusão por módulo, com prioridade, estado do item e critério de saída. O registro é um snapshot revisável, baseado no [plano executivo M1–M12](https://github.com/Lvc4br/engineering-platform/blob/main/docs/roadmap/plano-conclusao-m1-m12.md), no [registro vivo de pendências](https://github.com/Lvc4br/engineering-platform/blob/main/docs/quality/remaining-work-register.md) e no [relatório de estado de 14/12/2026](https://github.com/Lvc4br/engineering-platform/blob/main/docs/reports/relatorio-estado-atual-2026-12-14.md). Os estados não se atualizam automaticamente: cada revisão deve confrontar novamente as fontes do repositório Engineering Platform.


### Histórico de decisões e aprendizados

A árvore também apresenta um histórico de decisões técnicas por módulo, com problema, decisão, justificativa, implementação registrada, correções, impactos e documentos-fonte. O primeiro recorte reúne 10 decisões de M1, M2, M4, M5, M6, M9 e M10–M12. Alternativas só aparecem quando a documentação consultada as registra; ausência de registro não é tratada como prova de que não foram avaliadas.

A seção distingue decisão documentada, implementação e teste escrito. Testes escritos não são apresentados como executados, e decisões provisórias — especialmente as fundações tecnológicas do M2 — continuam explicitamente provisórias. Dataset: [engineeringPlatformDecisionHistory.json](src/data/engineeringPlatformDecisionHistory.json).


### Registro de falhas, vulnerabilidades e aprendizado competitivo

A árvore de desenvolvimento inclui um registro estruturado de 12 itens internos e 4 lições competitivas. Cada ocorrência interna diferencia categoria, severidade, evidência, causa/contexto, correção ou mitigação, teste de regressão, aprendizado e estado atual. As lições externas apontam para advisories e notas públicas de Autodesk, Bentley e Graphisoft; são usadas para aprender sobre classes de risco, nunca como prova de que a Engineering Platform tenha as mesmas vulnerabilidades.

O registro separa defeitos, vulnerabilidades, riscos, limitações e incidentes. Correção registrada não significa validação executada; teste escrito não significa teste aprovado. Dataset: [engineeringPlatformFailureLearning.json](src/data/engineeringPlatformFailureLearning.json).


### Auditoria de evolução e maturidade

A página **Experiência** também apresenta uma auditoria de seis trilhas de mudança dos módulos M3 e M4, conectando commits observáveis a problemas, correções, testes escritos e lacunas de validação. A auditoria não inventa datas de descoberta nem trata commit como prova de execução. Ela distingue correção versionada, implementação, teste escrito e validação pendente. O recorte não representa uma auditoria exaustiva de todos os commits. Dataset: [engineeringPlatformMaturityAudit.json](src/data/engineeringPlatformMaturityAudit.json).


A auditoria foi ampliada para **16 trilhas** cobrindo M3–M12. Para M5/M6 e M7/M10/M11/M12, os eventos foram vinculados a hashes e arquivos específicos consultados no Git. Para M8 e M9, a documentação de estado sustenta a classificação de maturidade, mas o recorte consultado não permite atribuir commits específicos sem inferência; por isso, os campos de commits permanecem vazios. As lacunas continuam visíveis como abertas, e a ausência de evidência não é convertida em conclusão.


## Engineering Platform — árvore de dependências M1–M12

A página **Experiência** inclui uma segunda camada de leitura da árvore do Engineering Platform: o grafo de dependências técnicas e gates de conclusão entre os doze módulos. Ele complementa a timeline histórica (que registra eventos e commits) sem confundir cronologia com dependência.

- **Pré-condição:** requisito para a capacidade completa descrita.
- **Integração:** relação de consumo/integração entre domínios; pode haver protótipos parciais sem integração concluída.
- **Governança:** gate de segurança, confiança ou autorização.
- **Sequência recomendada:** ordem de qualificação, não bloqueio técnico absoluto.
- Os nove gates listados para M4–M12 resumem os critérios ainda pendentes no roadmap de 14/12/2026; não são prova de falha em execução.
- O grafo explica explicitamente que M5 amplia a geometria/quantitativos de M6 sem bloquear todo o protótipo BIM, e que M7 pode orquestrar análises M8 sem ser requisito para o solver experimental isolado.
- Fonte de dados: `src/data/engineeringPlatformDependencyGraph.json`; fontes de estado: [roadmap M1–M12](https://github.com/Lvc4br/engineering-platform/blob/main/docs/roadmap/plano-conclusao-m1-m12.md) e [registro vivo de pendências](https://github.com/Lvc4br/engineering-platform/blob/main/docs/quality/remaining-work-register.md).

O grafo é uma interpretação documentada do roadmap. Não declara integração, build, teste aprovado, validação profissional ou release que não tenham evidência própria.


## Narrativa de evolução baseada em commits

A árvore de desenvolvimento também apresenta uma narrativa por trilhas auditadas, conectando o que foi versionado, a mudança de maturidade registrada, as evidências Git, o que ainda precisa ser comprovado e as relações com o grafo M1–M12.

- Fonte de dados: `src/data/engineeringPlatformCommitJourney.json`.
- Recorte atual: 16 trilhas auditadas e 25 referências de commit, cobrindo M3–M12.
- M1/M2 permanecem no histórico de decisões e na timeline documental; não foram convertidos artificialmente em trilhas com hashes sem associação específica.
- Cada trilha preserva o estado anterior, o resultado registrado e a pendência de validação.
- Datas de descoberta não são inferidas pela data de commits de correção.
- A visualização não equivale a changelog exaustivo de todos os commits: representa somente mudanças com evidência suficiente na auditoria de maturidade.

Os testes de interface para a narrativa foram adicionados, mas sua execução depende de ambiente de build/teste disponível.


## Retrospectiva crítica de engenharia

A seção **Experiência** agora reúne uma retrospectiva crítica baseada nos registros de decisões, falhas, auditoria de maturidade e trilhas de commits do Engineering Platform.

- Fonte consolidada: `src/data/engineeringPlatformCriticalReview.json`.
- 6 conclusões transversais, 4 práticas positivas, 4 grupos de riscos prioritários, 12 registros internos e 10 decisões técnicas.
- Cada registro preserva a classificação original: defeito, risco, limitação ou lacuna de validação. Causa, correção e regressão necessária são apresentadas separadamente.
- Quando existe associação verificável com uma trilha auditada, a retrospectiva mostra a referência e os commits relacionados. Ausência de associação não é preenchida por inferência.
- Os trade-offs documentados incluem snapshots de histórico CAD2D, adapters experimentais, projeção BIM unidirecional e políticas de confiança sem sandbox.
- A retrospectiva não calcula produtividade por contagem de commits, não presume causalidade sem fonte e não transforma correção versionada em teste aprovado.
- As lições competitivas são referências de práticas e classes de risco; não são evidência de vulnerabilidade equivalente no Engineering Platform.

Prioridades transversais destacadas: validação executável reproduzível; robustez de importação/interoperabilidade; isolamento e colaboração; qualificação profissional e de release.


## Análise profunda da Engineering Platform

A árvore de desenvolvimento inclui agora uma análise crítica do projeto e uma matriz de priorização de 14 riscos/desbloqueios, com critérios de saída e quatro ondas de execução.

- Dataset: `src/data/engineeringPlatformDeepAnalysis.json`.
- A análise cobre produto, arquitetura, CAD2D, CAD3D, BIM, M7–M8, segurança M9–M11, release M12, UX e mercado.
- O diagnóstico separa evidência documental de validação executada e não declara build, CTest, benchmark ou pentest aprovados.
- Os documentos completos ficam no repositório Engineering Platform: [matriz de priorização](https://github.com/Lvc4br/engineering-platform/blob/main/docs/quality/matriz-priorizacao-riscos-e-desbloqueios-2026-12-14.md) e [análise crítica profunda](https://github.com/Lvc4br/engineering-platform/blob/main/docs/reports/analise-critica-profunda-2026-12-14.md).
