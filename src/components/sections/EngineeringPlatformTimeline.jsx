import { useMemo, useState } from "react";
import timeline from "../../data/engineeringPlatformTimeline.json";
import moduleRegistry from "../../data/engineeringPlatformModules.json";
import decisionHistory from "../../data/engineeringPlatformDecisionHistory.json";
import failureLearning from "../../data/engineeringPlatformFailureLearning.json";
import maturityAudit from "../../data/engineeringPlatformMaturityAudit.json";
import dependencyGraph from "../../data/engineeringPlatformDependencyGraph.json";
import commitJourney from "../../data/engineeringPlatformCommitJourney.json";
import criticalReview from "../../data/engineeringPlatformCriticalReview.json";
import deepAnalysis from "../../data/engineeringPlatformDeepAnalysis.json";

const REPOSITORY_URL = `https://github.com/${timeline.repository}`;
const BRANCHES = [
  { id: "vision", title: "01 / Visão e concepção", description: "A ideia ganha identidade, princípios, escopo e direção de produto.", ids: ["origin-repository", "founding-manifesto", "project-roadmap", "product-family", "construction-research"] },
  { id: "foundation", title: "02 / Fundação técnica", description: "Requisitos, provas de conceito e núcleo compartilhado da plataforma.", ids: ["m1-acceptance", "m2-corpus", "m2-foundations", "m2-conditional-closure", "m3-core", "m3-hardening"] },
  { id: "product", title: "03 / Núcleo de produto", description: "Capacidades de CAD 2D, CAD 3D e integração BIM.", ids: ["m4-cad2d", "m5-cad3d", "m6-bim-bridge"] },
  { id: "cross-cutting", title: "04 / Capacidades transversais", description: "Automação, análise, colaboração, extensões e preparação de release.", ids: ["m7-m12"] },
  { id: "maturity", title: "05 / Qualidade e memória", description: "Segurança, aprendizado com falhas e preservação da história do desenvolvimento.", ids: ["failure-learning", "timeline-chronicle"] }
];

export default function EngineeringPlatformTimeline() {
  const [area, setArea] = useState("Todas");
  const [query, setQuery] = useState("");
  const [moduleFilter, setModuleFilter] = useState("Todos");
  const areas = useMemo(() => [...new Set(timeline.events.map((event) => event.area))], []);
  const events = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");
    return timeline.events.filter((event) => {
      const matchesArea = area === "Todas" || event.area === area;
      const searchable = [event.title, event.summary, event.phase, event.area, event.status].join(" ").toLocaleLowerCase("pt-BR");
      return matchesArea && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [area, query]);
  const eventById = useMemo(() => Object.fromEntries(timeline.events.map((event) => [event.id, event])), []);
  const visibleBranches = BRANCHES.map((branch) => ({
    ...branch,
    events: events.filter((event) => branch.ids.includes(event.id))
  })).filter((branch) => branch.events.length > 0);

  return (
    <section className="section ep-timeline" aria-labelledby="ep-timeline-title">
      <div className="container">
        <div className="ep-timeline__heading">
          <div>
            <p className="eyebrow">Estudo de caso · Engenharia de software</p>
            <h2 id="ep-timeline-title" className="section-title">Da visão à plataforma.</h2>
            <p className="section-copy">Uma árvore de processos em cinco ramificações, reconstruída a partir do histórico versionado e dos documentos do Engineering Platform.</p>
          </div>
          <a className="ep-timeline__repo" href={REPOSITORY_URL} target="_blank" rel="noreferrer">Repositório no GitHub ↗</a>
        </div>
        <div className="ep-timeline__root"><span>RAIZ DO PROJETO</span><strong>Engineering Platform</strong><small>Uma plataforma modular para engenharia, criação e indústria</small></div>
        <div className="ep-timeline__metrics" aria-label="Resumo do histórico">
          <div><strong>{timeline.events.length}</strong><span>marcos agrupados</span></div>
          <div><strong>{timeline.sourceScope.observedCommitCount.toLocaleString("pt-BR")}</strong><span>commits observados*</span></div>
          <div><strong>{BRANCHES.length}</strong><span>ramificações do processo</span></div>
        </div>
        <div className="ep-timeline__filters">
          <label><span>Filtrar por área</span><select value={area} onChange={(event) => setArea(event.target.value)}><option>Todas</option>{areas.map((item) => <option key={item}>{item}</option>)}</select></label>
          <label className="ep-timeline__search"><span>Buscar na árvore</span><input value={query} onChange={(event) => setQuery(event.target.value)} type="search" placeholder="Ex.: CAD, BIM, segurança…" /></label>
          <p className="ep-timeline__result" role="status">{events.length} de {timeline.events.length} marcos</p>
        </div>
        <section className="ep-module-explorer" aria-labelledby="ep-module-title">
          <div className="ep-module-explorer__heading">
            <div><p className="eyebrow">Raio-X de produto</p><h3 id="ep-module-title">Evolução módulo a módulo.</h3></div>
            <span>{moduleRegistry.modules.length.toString().padStart(2, "0")} módulos mapeados</span>
          </div>
          <p className="ep-module-explorer__intro">Abra cada módulo para consultar objetivo, entregas registradas, lacunas conhecidas e commits de referência. O estado é descrito com cautela: código versionado, teste executado e produto validado são evidências diferentes.</p>
          <div className="ep-module-explorer__filters">
            <label htmlFor="ep-module-filter">Selecionar módulo</label>
            <select id="ep-module-filter" value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)}>
              <option>Todos</option>{moduleRegistry.modules.map((module) => <option key={module.id} value={module.id}>{module.id} · {module.name}</option>)}
            </select>
          </div>
          <div className="ep-module-explorer__grid">
            {moduleRegistry.modules.filter((module) => moduleFilter === "Todos" || module.id === moduleFilter).map((module) => (
              <article className="ep-module-card" key={module.id}>
                <div className="ep-module-card__top"><span>{module.id}</span><small>{module.maturity}</small></div>
                <h4>{module.name}</h4>
                <p className="ep-module-card__status">{module.status}</p>
                <p className="ep-module-card__objective">{module.objective}</p>
                <details>
                  <summary>Ver escopo, pendências e evidências <span aria-hidden="true">＋</span></summary>
                  <div className="ep-module-card__detail">
                    <div><h5>Registrado / entregue</h5><ul>{module.delivered.map((item) => <li key={item}>{item}</li>)}</ul></div>
                    <div><h5>Próximas lacunas</h5><ul>{module.pending.map((item) => <li key={item}>{item}</li>)}</ul></div>
                    <div className="ep-module-work" aria-label={`Plano de conclusão de ${module.id}`}>
                      <h5>Plano de conclusão · {module.workItems?.length || 0} itens</h5>
                      <ol>
                        {(module.workItems || []).map((item) => (
                          <li key={item.id} className="ep-module-work__item">
                            <div className="ep-module-work__meta"><code>{item.id}</code><span>{item.priority}</span><small>{item.state}</small></div>
                            <strong>{item.title}</strong>
                            <p><b>Critério de saída:</b> {item.exitCriteria}</p>
                          </li>
                        ))}
                      </ol>
                    </div>
                    <p className="ep-module-card__caveat"><strong>Limite de interpretação:</strong> {module.caveat}</p>
                    <div className="ep-module-card__commits"><h5>Commits de referência</h5>{module.commits.map((commit) => <a key={commit} href={`${REPOSITORY_URL}/commit/${commit}`} target="_blank" rel="noreferrer"><code>{commit}</code><span>↗</span></a>)}</div>
                  </div>
                </details>
              </article>
            ))}
          </div>
          <p className="ep-module-explorer__note">{moduleRegistry.note}</p>
          <div className="ep-module-sources"><strong>Fontes de acompanhamento</strong>{moduleRegistry.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</div>
        </section>

        <section className="ep-dependency-graph" aria-labelledby="ep-dependency-graph-title">
          <div className="ep-dependency-graph__heading">
            <div><p className="eyebrow">Arquitetura · dependências e bloqueios</p><h3 id="ep-dependency-graph-title">O que precisa existir para cada módulo avançar.</h3></div>
            <span>{dependencyGraph.edges.length} relações · {dependencyGraph.blockers.length} gates abertos</span>
          </div>
          <p className="ep-dependency-graph__intro">{dependencyGraph.note}</p>
          <div className="ep-dependency-graph__legend" aria-label="Legenda dos tipos de relação">
            <span className="is-required">Pré-condição</span><span className="is-integration">Integração</span><span className="is-governance">Governança</span><span className="is-sequence">Sequência recomendada</span>
          </div>
          <div className="ep-dependency-graph__nodes">
            {dependencyGraph.nodes.filter((node) => moduleFilter === "Todos" || node.id === moduleFilter).map((node) => (
              <article className="ep-dependency-graph__node" key={node.id}>
                <div><span>{node.id}</span><small>{node.status}</small></div><h4>{node.name}</h4><p>{node.exit}</p>
                <ul>{dependencyGraph.edges.filter((edge) => edge.from === node.id || edge.to === node.id).map((edge) => (
                  <li key={edge.id}><span className={`ep-dependency-graph__type is-${edge.type}`}>{edge.from === node.id ? "→" : "←"} {edge.type}</span><strong>{edge.from === node.id ? edge.to : edge.from}</strong><small>{edge.label}</small></li>
                ))}</ul>
              </article>
            ))}
          </div>
          <div className="ep-dependency-graph__relations">
            <h4>Relações e justificativas</h4>
            {dependencyGraph.edges.filter((edge) => moduleFilter === "Todos" || edge.from === moduleFilter || edge.to === moduleFilter).map((edge) => (
              <article key={edge.id}>
                <div><strong>{edge.from} → {edge.to}</strong><span className={`ep-dependency-graph__type is-${edge.type}`}>{edge.type}</span><small>{edge.label}</small></div>
                <p>{edge.rationale}</p><small>Base: {edge.evidence} · classificação: {edge.status}</small>
              </article>
            ))}
          </div>
          <div className="ep-dependency-graph__blockers">
            <h4>Gates que ainda impedem declarar capacidades completas</h4>
            {dependencyGraph.blockers.filter((item) => moduleFilter === "Todos" || item.module === moduleFilter).map((item) => (
              <article key={item.id}><strong>{item.module} · {item.title}</strong><p>{item.criteria}</p></article>
            ))}
          </div>
          <ul className="ep-dependency-graph__semantics">{dependencyGraph.semantics.map((item) => <li key={item}>{item}</li>)}</ul>
          <p className="ep-dependency-graph__source">Fonte de estado: <a href="https://github.com/Lvc4br/engineering-platform/blob/main/docs/roadmap/plano-conclusao-m1-m12.md" target="_blank" rel="noreferrer">Plano de conclusão M1–M12 ↗</a> · <a href="https://github.com/Lvc4br/engineering-platform/blob/main/docs/quality/remaining-work-register.md" target="_blank" rel="noreferrer">Registro vivo de pendências ↗</a></p>
        </section>

        <section className="ep-commit-journey" aria-labelledby="ep-commit-journey-title">
          <div className="ep-commit-journey__heading">
            <div><p className="eyebrow">História baseada em evidências Git</p><h3 id="ep-commit-journey-title">A evolução registrada, etapa por etapa.</h3></div>
            <span>{commitJourney.summary.tracks} trilhas · {commitJourney.summary.commitReferences} commits</span>
          </div>
          <p className="ep-commit-journey__intro">{commitJourney.policy}</p>
          <div className="ep-commit-journey__list">
            {commitJourney.tracks.filter((track) => moduleFilter === "Todos" || track.moduleId === moduleFilter).map((track) => (
              <article className="ep-commit-journey__item" key={track.id}>
                <div className="ep-commit-journey__rail"><span>{track.moduleId}</span><i aria-hidden="true" /></div>
                <div className="ep-commit-journey__body">
                  <div className="ep-commit-journey__meta"><span>{track.id}</span><span className={`is-${track.status}`}>{maturityAudit.statuses.find((status) => status.id === track.status)?.label || track.status}</span></div>
                  <h4>{track.title}</h4><p>{track.context}</p>
                  <div className="ep-commit-journey__change"><strong>O que foi versionado</strong><p>{track.outcome}</p></div>
                  <div className="ep-commit-journey__maturity"><div><span>Antes</span><p>{track.maturityBefore}</p></div><div><span>Depois do registro</span><p>{track.maturityAfter}</p></div></div>
                  <div className="ep-commit-journey__remaining"><strong>O que ainda precisa ser provado</strong><p>{track.remaining}</p></div>
                  <div className="ep-commit-journey__commits"><strong>Evidências versionadas ({track.commits.length})</strong>
                    {track.commits.length ? <ul>{track.commits.map((sha) => <li key={sha}><a href={`${REPOSITORY_URL}/commit/${sha}`} target="_blank" rel="noreferrer"><code>{sha.slice(0, 12)}</code><span>↗</span></a></li>)}</ul> : <p>Não há commit específico associado nesta auditoria.</p>}
                  </div>
                  <div className="ep-commit-journey__relations"><span>Relações no grafo</span>{track.relatedEdges.map((id) => { const edge = dependencyGraph.edges.find((item) => item.id === id); return edge ? <span key={id}>{edge.from} → {edge.to}</span> : null; })}</div>
                  <a className="ep-commit-journey__source" href={track.source} target="_blank" rel="noreferrer">Abrir registro de origem ↗</a>
                </div>
              </article>
            ))}
          </div>
          <p className="ep-commit-journey__footnote">A auditoria começa em M3 porque as trilhas M1/M2 disponíveis são predominantemente documentais e não têm hashes específicos associados. M8 e M9 aparecem apenas quando há trilha registrada; a ausência de commits não é preenchida por inferência. Fonte: snapshot {commitJourney.sourceSnapshot}.</p>
        </section>

        <section className="ep-critical-review" aria-labelledby="ep-critical-review-title">
          <div className="ep-critical-review__heading">
            <div><p className="eyebrow">Retrospectiva · análise crítica baseada em evidências</p><h3 id="ep-critical-review-title">O que a engenharia ensinou até aqui.</h3></div>
            <span>{criticalReview.findings.length} registros · {criticalReview.decisions.length} decisões</span>
          </div>
          <p className="ep-critical-review__policy">{criticalReview.evidencePolicy}</p>
          <div className="ep-critical-review__insights">
            {criticalReview.overview.map((item) => <article key={item.id}><span>{item.id}</span><h4>{item.title}</h4><p>{item.finding}</p><div><strong>Consequência</strong><p>{item.implication}</p></div><small>Evidências: {item.evidence.join(" · ")}</small></article>)}
          </div>
          <div className="ep-critical-review__columns">
            <div><h4>Práticas que funcionaram</h4>{criticalReview.strengths.map((item) => <article key={item.title}><strong>{item.title}</strong><p>{item.detail}</p></article>)}</div>
            <div><h4>Riscos transversais prioritários</h4>{criticalReview.recurringRisks.map((item) => <article key={item.title}><div><strong>{item.title}</strong><span>{item.priority}</span></div><small>Módulos: {item.modules.join(", ")}</small><p>{item.next}</p></article>)}</div>
          </div>
          <div className="ep-critical-review__findings">
            <h4>Registro crítico: problema, correção e regressão necessária</h4>
            {criticalReview.findings.filter((item) => moduleFilter === "Todos" || item.moduleId === moduleFilter).map((item) => (
              <details key={item.id}><summary><span>{item.id} · {item.moduleId}</span><strong>{item.title}</strong><small>{item.severity} · {item.status}</small></summary>
                <div><p><strong>Problema:</strong> {item.problem}</p><p><strong>Causa registrada:</strong> {item.cause}</p><p><strong>Correção/mitigação:</strong> {item.correction}</p><p><strong>Regressão necessária:</strong> {item.regression}</p><p><strong>Aprendizado:</strong> {item.learning}</p>
                {item.linkedAudit && <p>Trilha relacionada: <strong>{item.linkedAudit}</strong></p>}
                {item.linkedCommits.length>0 && <p>Commits: {item.linkedCommits.map((sha) => <a key={sha} href={`${REPOSITORY_URL}/commit/${sha}`} target="_blank" rel="noreferrer"><code>{sha.slice(0,12)}</code></a>)}</p>}
                <small>Classificação: {item.analysisClass} · evidência: {item.evidence} · origem: {item.source}</small></div>
              </details>
            ))}
          </div>
          <div className="ep-critical-review__decisions">
            <h4>Decisões técnicas e seus trade-offs</h4>
            {criticalReview.decisions.filter((item) => moduleFilter === "Todos" || item.moduleId === moduleFilter).map((item) => (
              <article key={item.id}><span>{item.moduleId} · {item.evidenceLevel}</span><h5>{item.title}</h5><p><strong>Problema:</strong> {item.problem}</p><p><strong>Escolha:</strong> {item.decision}</p><p><strong>Justificativa:</strong> {item.rationale}</p><p><strong>Trade-off/correção:</strong> {item.corrections}</p><p><strong>Impacto registrado:</strong> {item.implementation}</p></article>
            ))}
          </div>
          <p className="ep-critical-review__caveat">{criticalReview.competitorCaveat}</p>
        </section>

        <section className="ep-deep-analysis" aria-labelledby="ep-deep-analysis-title">
          <div className="ep-critical-review__heading">
            <div><p className="eyebrow">Diagnóstico de produto · prioridade por evidência</p><h3 id="ep-deep-analysis-title">Da ambição à entrega demonstrável.</h3></div>
            <span>{deepAnalysis.priorities.length} prioridades · {deepAnalysis.dimensions.length} dimensões</span>
          </div>
          <p className="ep-deep-analysis__verdict">{deepAnalysis.verdict}</p>
          <p className="ep-critical-review__policy">{deepAnalysis.method}</p>
          <div className="ep-deep-analysis__links">{deepAnalysis.documents.map((doc) => <a key={doc.title} href={doc.url} target="_blank" rel="noreferrer"><strong>{doc.title}</strong><small>Commit {doc.commit.slice(0,12)}</small></a>)}</div>
          <div className="ep-deep-analysis__matrix">
            <h4>Matriz de riscos e desbloqueios</h4>
            {deepAnalysis.priorities.map((item) => <article key={item.id}>
              <div className="ep-deep-analysis__priority"><span>{item.id}</span><b>{item.priority}</b><small>{item.module}</small></div>
              <div className="ep-deep-analysis__risk"><h5>{item.title}</h5><p>{item.area}</p><div className="ep-deep-analysis__scores"><span>Impacto {item.impact}/5</span><span>Exposição {item.exposure}/5</span><span>Dificuldade {item.difficulty}/5</span><span>Triagem {item.score}</span></div><p><strong>Evidência:</strong> {item.evidence}</p><p><strong>Critério de saída:</strong> {item.exit}</p></div>
            </article>)}
          </div>
          <div className="ep-deep-analysis__dimensions">
            <h4>Análise por dimensão</h4>
            {deepAnalysis.dimensions.map((item) => <article key={item.name}><h5>{item.name}</h5><p>{item.assessment}</p><small>Direção: {item.recommendation}</small></article>)}
          </div>
          <div className="ep-deep-analysis__waves">
            <h4>Ondas recomendadas</h4>
            {deepAnalysis.waves.map((item,index) => <article key={item.title}><span>0{index+1}</span><div><h5>{item.title}</h5><p>{item.goal}</p><small>{item.exit}</small></div></article>)}
          </div>
          <div className="ep-deep-analysis__decisions">
            <article><h4>Manter</h4>{deepAnalysis.recommendations.keep.map(x=><p key={x}>+ {x}</p>)}</article>
            <article><h4>Mudar</h4>{deepAnalysis.recommendations.change.map(x=><p key={x}>↗ {x}</p>)}</article>
            <article><h4>Pausar temporariamente</h4>{deepAnalysis.recommendations.pause.map(x=><p key={x}>– {x}</p>)}</article>
          </div>
        </section>

        <section className="ep-decision-history" aria-labelledby="ep-decision-history-title">
          <div className="ep-decision-history__heading">
            <div><p className="eyebrow">Memória técnica · decisões e aprendizados</p><h3 id="ep-decision-history-title">Por que o projeto tomou este caminho.</h3></div>
            <span>{decisionHistory.decisions.length.toString().padStart(2, "0")} decisões reconstruídas</span>
          </div>
          <p className="ep-decision-history__intro">{decisionHistory.note}</p>
          <div className="ep-decision-history__list">
            {decisionHistory.decisions.filter((decision) => moduleFilter === "Todos" || decision.moduleId === moduleFilter).map((decision) => (
              <article className="ep-decision-card" key={decision.id}>
                <div className="ep-decision-card__meta"><span>{decision.moduleId}</span><time>{decision.date || "Data não determinada"}</time><small>{decision.evidenceLevel === "tested-written" ? "Teste escrito · execução pendente" : decision.evidenceLevel === "implemented" ? "Implementação registrada" : "Decisão documentada"}</small></div>
                <h4>{decision.title}</h4>
                <details>
                  <summary>Problema, decisão, consequências e fontes <span aria-hidden="true">＋</span></summary>
                  <div className="ep-decision-card__detail">
                    <div><h5>Problema</h5><p>{decision.problem}</p></div>
                    <div><h5>Decisão tomada</h5><p>{decision.decision}</p></div>
                    <div><h5>Justificativa</h5><p>{decision.rationale}</p></div>
                    <div><h5>Implementação registrada</h5><p>{decision.implementation}</p></div>
                    <div><h5>Correções e aprendizados</h5><p>{decision.corrections}</p></div>
                    <div><h5>Alternativas registradas</h5>{decision.alternatives.length ? <ul>{decision.alternatives.map((item) => <li key={item}>{item}</li>)}</ul> : <p>Não localizadas como alternativas explícitas na fonte consultada.</p>}</div>
                    <div><h5>Impactos relacionados</h5><div className="ep-decision-card__impacts">{decision.impacts.map((id) => <span key={id}>{id}</span>)}</div></div>
                    <div className="ep-decision-card__sources"><h5>Evidências documentais</h5>{decision.sources.map((source) => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label} ↗</a>)}</div>
                  </div>
                </details>
              </article>
            ))}
          </div>
          <p className="ep-decision-history__footnote">A ausência de alternativas registradas não prova que nenhuma foi considerada. Nenhuma decisão nesta seção é apresentada como teste executado ou release sem evidência específica.</p>
        </section>

        <section className="ep-failure-history" aria-labelledby="ep-failure-history-title">
          <div className="ep-failure-history__heading">
            <div><p className="eyebrow">Registro de qualidade · segurança · melhoria contínua</p><h3 id="ep-failure-history-title">O que deu errado — e o que aprendemos.</h3></div>
            <span>{failureLearning.internalFindings.length} registros internos · {failureLearning.competitiveLessons.length} lições externas</span>
          </div>
          <p className="ep-failure-history__intro">{failureLearning.evidencePolicy}</p>
          <div className="ep-failure-history__summary">
            <span><strong>{failureLearning.internalFindings.filter((item) => item.severity === "Crítica").length}</strong> riscos/itens críticos registrados</span>
            <span><strong>{failureLearning.internalFindings.filter((item) => item.status.startsWith("Aberto")).length}</strong> itens ainda abertos</span>
            <span><strong>{failureLearning.competitiveLessons.length}</strong> lições competitivas</span>
          </div>
          <h4 className="ep-failure-history__subheading">Registro interno · Engineering Platform</h4>
          <div className="ep-failure-history__list">
            {failureLearning.internalFindings.filter((item) => moduleFilter === "Todos" || item.moduleId === moduleFilter).map((item) => (
              <article className="ep-failure-card" key={item.id}>
                <div className="ep-failure-card__meta"><span>{item.id}</span><span>{item.moduleId}</span><span>{item.category}</span><span className={item.severity === "Crítica" ? "is-critical" : ""}>{item.severity}</span><small>{item.evidence}</small></div>
                <h5>{item.title}</h5>
                <p className="ep-failure-card__status">{item.status}</p>
                <details>
                  <summary>Ver causa, correção e prevenção <span aria-hidden="true">＋</span></summary>
                  <div className="ep-failure-card__detail">
                    <div><strong>Problema</strong><p>{item.problem}</p></div>
                    <div><strong>Causa / contexto</strong><p>{item.cause}</p></div>
                    <div><strong>Correção ou mitigação</strong><p>{item.correction}</p></div>
                    <div><strong>Teste de regressão / critério de saída</strong><p>{item.regression}</p></div>
                    <div><strong>Aprendizado</strong><p>{item.learning}</p></div>
                    <div className="ep-failure-card__source"><a href={`https://github.com/Lvc4br/engineering-platform/blob/main/${item.source}`} target="_blank" rel="noreferrer">Abrir registro-fonte ↗</a>{item.commit ? <a href={`https://github.com/Lvc4br/engineering-platform/commit/${item.commit}`} target="_blank" rel="noreferrer">Correção versionada · {item.commit} ↗</a> : null}</div>
                  </div>
                </details>
              </article>
            ))}
          </div>
          <h4 className="ep-failure-history__subheading">Aprendizado competitivo · evidências públicas</h4>
          <div className="ep-failure-history__list ep-failure-history__list--competitive">
            {failureLearning.competitiveLessons.map((item) => (
              <article className="ep-failure-card ep-failure-card--competitive" key={item.id}>
                <div className="ep-failure-card__meta"><span>{item.id}</span><span>{item.category}</span><small>{item.evidence}</small></div>
                <h5>{item.title}</h5>
                <details>
                  <summary>Ver observação e aplicação <span aria-hidden="true">＋</span></summary>
                  <div className="ep-failure-card__detail">
                    <div><strong>O que a fonte pública registra</strong><p>{item.observation}</p></div>
                    <div><strong>Lição aplicada</strong><p>{item.lesson}</p></div>
                    <div><strong>Onde isso influencia nosso projeto</strong><p>{item.application}</p></div>
                    <div className="ep-failure-card__source"><a href={item.source} target="_blank" rel="noreferrer">Fonte pública original ↗</a></div>
                  </div>
                </details>
              </article>
            ))}
          </div>
          <h4 className="ep-failure-history__subheading">Regras de prevenção incorporadas ao processo</h4>
          <ul className="ep-failure-history__rules">{failureLearning.rules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
          <p className="ep-failure-history__footnote">Risco, limitação, defeito, vulnerabilidade e incidente não são sinônimos. Os registros não afirmam exploração externa. Correção registrada não equivale a validação executada.</p>
        </section>

        <section className="ep-maturity-audit" aria-labelledby="ep-maturity-audit-title">
          <div className="ep-maturity-audit__heading">
            <div><p className="eyebrow">Auditoria de evolução · evidência por commit</p><h3 id="ep-maturity-audit-title">O que mudou — e o que ainda precisa ser provado.</h3></div>
            <span>{maturityAudit.entries.length.toString().padStart(2, "0")} trilhas auditadas</span>
          </div>
          <p className="ep-maturity-audit__intro">{maturityAudit.evidencePolicy}</p>
          <div className="ep-maturity-audit__summary">
            <span><strong>{maturityAudit.entries.filter((item) => item.status === "corrected-unverified").length}</strong> correções versionadas</span>
            <span><strong>{maturityAudit.entries.filter((item) => item.status === "test-written").length}</strong> testes escritos / validação pendente</span>
            <span><strong>{maturityAudit.entries.filter((item) => item.status === "implemented-unverified").length}</strong> implementações sem qualificação</span>
            <span><strong>{maturityAudit.entries.filter((item) => item.status === "open").length}</strong> lacunas abertas</span>
          </div>
          <div className="ep-maturity-audit__list">
            {maturityAudit.entries.filter((item) => moduleFilter === "Todos" || item.moduleId === moduleFilter).map((item) => (
              <article className="ep-maturity-audit__card" key={item.id}>
                <div className="ep-maturity-audit__meta"><span>{item.id}</span><span>{item.moduleId}</span><span>{item.category}</span><small>{maturityAudit.statuses.find((status) => status.id === item.status)?.label || item.status}</small></div>
                <h4>{item.title}</h4>
                <p>{item.context}</p>
                <details>
                  <summary>Ver evolução, commits e o que falta provar <span aria-hidden="true">＋</span></summary>
                  <div className="ep-maturity-audit__detail">
                    <div><strong>Estado anterior documentado</strong><p>{item.maturityBefore}</p></div>
                    <div><strong>Alteração e resultado versionado</strong><p>{item.outcome}</p></div>
                    <div><strong>Estado posterior — sem extrapolar evidências</strong><p>{item.maturityAfter}</p></div>
                    <div><strong>O que ainda falta</strong><p>{item.remaining}</p></div>
                    <div><strong>Identificação da ocorrência</strong><p>{item.identifiedNote}</p></div>
                    <div className="ep-maturity-audit__commits"><strong>Commits de mudança</strong>{item.changeCommits.map((commit) => <a key={commit} href={`https://github.com/Lvc4br/engineering-platform/commit/${commit}`} target="_blank" rel="noreferrer"><code>{commit.slice(0, 10)}</code><span>↗</span></a>)}</div>
                    <div className="ep-maturity-audit__source"><span>Evidência: {item.evidenceLevel}</span><a href={item.source} target="_blank" rel="noreferrer">Abrir documento-fonte ↗</a></div>
                  </div>
                </details>
              </article>
            ))}
          </div>
          <ul className="ep-maturity-audit__rules">{maturityAudit.interpretationRules.map((rule) => <li key={rule}>{rule}</li>)}</ul>
          <p className="ep-maturity-audit__footnote">Datas de descoberta não são inferidas a partir da data de correção. Quando não há commit de origem identificado, a auditoria declara essa lacuna. A auditoria cobre um recorte de mudanças com documentação suficiente, não todos os commits do repositório.</p>
        </section>

        <section className="ep-dependencies" aria-labelledby="ep-dependencies-title">
          <div className="ep-dependencies__heading">
            <div><p className="eyebrow">Arquitetura e relações</p><h3 id="ep-dependencies-title">Como os módulos se conectam.</h3></div>
            <span>{timeline.dependencies.length.toString().padStart(2, "0")} relações mapeadas</span>
          </div>
          <p className="ep-dependencies__intro">As relações abaixo explicam a evolução e o compartilhamento de fundamentos entre os módulos. Elas não significam que todos os fluxos estejam integrados ou validados em execução.</p>
          <ol className="ep-dependencies__list">
            {timeline.dependencies.map((relation) => {
              const source = eventById[relation.from];
              const target = eventById[relation.to];
              if (!source || !target) return null;
              return (
                <li key={relation.id} className="ep-dependencies__item">
                  <div className="ep-dependencies__node"><span>ORIGEM</span><strong>{source.area}</strong><small>{source.title}</small></div>
                  <div className="ep-dependencies__connector" aria-label={`Relação: ${relation.kind}`}><span>{relation.kind}</span><span aria-hidden="true">→</span></div>
                  <div className="ep-dependencies__node"><span>DESTINO</span><strong>{target.area}</strong><small>{target.title}</small></div>
                  <p className="ep-dependencies__description">{relation.description}</p>
                  <details className="ep-dependencies__evidence">
                    <summary>Ver commits relacionados <span aria-hidden="true">＋</span></summary>
                    <ul>{relation.evidenceCommits.map((commit) => <li key={commit}><a href={`${REPOSITORY_URL}/commit/${commit}`} target="_blank" rel="noreferrer"><code>{commit}</code><span>↗</span></a></li>)}</ul>
                  </details>
                  <span className={`ep-dependencies__confidence ep-dependencies__confidence--${relation.confidence}`}>{relation.confidence === "documental" ? "Relação documentada" : "Interpretação arquitetural"}</span>
                </li>
              );
            })}
          </ol>
        </section>

        {visibleBranches.length ? (
          <div className="ep-timeline__branches">
            {visibleBranches.map((branch) => (
              <section className="ep-timeline__branch" key={branch.id} aria-labelledby={`ep-branch-${branch.id}`}>
                <header className="ep-timeline__branch-heading">
                  <span className="ep-timeline__branch-stem" aria-hidden="true" />
                  <div><h3 id={`ep-branch-${branch.id}`}>{branch.title}</h3><p>{branch.description}</p></div>
                  <span className="ep-timeline__branch-count">{branch.events.length.toString().padStart(2, "0")} nós</span>
                </header>
                <ol className="ep-timeline__list">
                  {branch.events.map((event) => (
                    <li className="ep-timeline__item" key={event.id}>
                      <span className="ep-timeline__node" aria-hidden="true">{String(timeline.events.findIndex((item) => item.id === event.id) + 1).padStart(2, "0")}</span>
                      <article className="ep-timeline__card">
                        <div className="ep-timeline__meta"><time>{event.date}</time><span>{event.phase}</span></div>
                        <h4>{event.title}</h4><p>{event.summary}</p>
                        <div className="ep-timeline__tags"><span>{event.area}</span><span>{event.status}</span></div>
                        <details><summary>Explorar evidências e commits <span aria-hidden="true">＋</span></summary>
                          <p className="ep-timeline__evidence-note">Os links abaixo apontam para registros no Git. Eles comprovam alterações versionadas, não necessariamente execução ou validação em ambiente real.</p>
                          <ul className="ep-timeline__commits">{event.commits.map((commit) => <li key={commit}><a href={`${REPOSITORY_URL}/commit/${commit}`} target="_blank" rel="noreferrer"><code>{commit}</code><span>Ver commit ↗</span></a></li>)}</ul>
                        </details>
                      </article>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        ) : <p className="ep-timeline__empty">Nenhum marco corresponde a esse filtro. Ajuste a área ou a busca.</p>}
        <p className="ep-timeline__disclaimer">* Fotografia da branch <code>{timeline.branch}</code> consultada em {timeline.snapshotDate}. Os {timeline.sourceScope.observedCommitCount.toLocaleString("pt-BR")} commits são uma contagem do histórico observado, não uma contagem de funcionalidades prontas. A origem da ideia antecede o primeiro commit e não recebe uma data presumida aqui.</p>
      </div>
    </section>
  );
}
