import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { sortProjects } from "../data/projects.js";
import useProjectCatalog from "../hooks/useProjectCatalog.js";
import { ptBRProjectContent } from "../data/ptBRProjectContent.js";

const categories = [
  { id: "all", label: "Todos os projetos" },
  { id: "3d-digital-art", label: "3D & Arte Digital" },
  { id: "software-engineering", label: "Software & Engenharia" },
  { id: "technical-art", label: "Technical Art" },
  { id: "experiments", label: "Experimentos" },
];
const tierOptions = [
  { id: "all", label: "Todos os tipos" },
  { id: "flagship", label: "Projetos principais" },
  { id: "tool", label: "Ferramentas" },
  { id: "study", label: "Estudos" },
];
const originOptions = [
  { id: "all", label: "Todas as origens" },
  { id: "independent", label: "Autorais / independentes" },
  { id: "academic-team", label: "Acadêmicos / colaborativos" },
  { id: "professional-confidential", label: "Profissionais · EGT" },
];
const statusOptions = [
  { id: "all", label: "Todos os estados" },
  { id: "Complete", label: "Concluído" },
  { id: "In progress", label: "Em andamento" },
  { id: "Planned", label: "Planejado" },
  { id: "Archive", label: "Arquivado" },
];
const experimentIds = new Set([
  "mouse-target", "diagnostics", "estufa-inteligente", "galeria-fotos",
  "game-tabuada", "aprendizado-escolar-2025", "csharp-learning",
]);
const technicalIds = new Set(["laser-study"]);

function getCategory(project) {
  if (project.area === "3d") return "3d-digital-art";
  if (technicalIds.has(project.id)) return "technical-art";
  if (experimentIds.has(project.id)) return "experiments";
  return "software-engineering";
}

function ProjectRow({ project, index }) {
  const title = project.apiTitle || ptBRProjectContent[project.id]?.title || project.title;
  const description = project.apiDescription || ptBRProjectContent[project.id]?.description || project.description;
  const image = project.apiImage || project.image;
  const area = project.area === "3d" ? "3d" : "code";
  const destination = `/work/${area}/${project.id}`;

  return (
    <article className={`work-list-item work-list-layout-${index % 3}`}>
      <Link to={destination} className="work-list-visual" aria-label={`Abrir ${title}`}>
        {image ? (
          <img src={image} alt={project.imageAlt || title} loading={index === 0 ? "eager" : "lazy"} decoding="async" />
        ) : (
          <div className="work-list-placeholder">{project.visualLabel || "Estudo visual"}</div>
        )}
        <span className="work-list-index">{project.number || String(index + 1).padStart(2, "0")}</span>
      </Link>
      <div className="work-list-copy">
        <div className="project-meta-line">
          <span>{categories.find((item) => item.id === getCategory(project))?.label}</span>
          <span className="status-dot">{{ Complete: "Concluído", "In progress": "Em andamento", Planned: "Planejado", Archive: "Arquivado" }[project.status] || project.status}</span>
        </div>
        <p className="project-kicker">{project.category === "Code" ? "Programação" : project.category} / {project.portfolioTier === "flagship" ? "Projeto principal" : project.portfolioTier === "tool" ? "Ferramenta" : "Estudo"}{project.portfolioOrigin === "academic-team" ? " / Acadêmico · Equipe" : project.portfolioOrigin === "professional-confidential" ? " / EGT Engenharia · Profissional" : ""}</p>
        <h2><Link to={destination}>{title}</Link></h2>
        <p>{description}</p>
        <Link className="text-link" to={destination} >Ver projeto <span aria-hidden="true">↗</span></Link>
      </div>
    </article>
  );
}

export default function Work() {
  const catalog = useProjectCatalog();
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeStatus, setActiveStatus] = useState("all");
  const [activeTier, setActiveTier] = useState("all");
  const [activeOrigin, setActiveOrigin] = useState("all");

  const visibleProjects = useMemo(() => sortProjects(catalog.filter((project) =>
    (activeCategory === "all" || getCategory(project) === activeCategory) &&
    (activeStatus === "all" || project.status === activeStatus) &&
    (activeTier === "all" || project.portfolioTier === activeTier) &&
    (activeOrigin === "all" || (project.portfolioOrigin || "independent") === activeOrigin)
  )), [catalog, activeCategory, activeStatus, activeTier, activeOrigin]);

  const reset = () => {
    setActiveCategory("all");
    setActiveStatus("all");
    setActiveTier("all");
    setActiveOrigin("all");
  };

  return (
    <div className="editorial-page">
      <section className="work-intro page-width">
        <p className="eyebrow">Projetos / Estudos selecionados &amp; protótipos</p>
        <div className="work-intro-grid">
          <h1>Uma prática<br /><em>em evolução.</em></h1>
          <div>
            <p>Projetos de criação visual, software e Technical Art, conectados pela curiosidade e pelo cuidado com o processo de criação.</p>
            <p className="work-intro-note">Cada projeto é identificado por seu estado real. Imagens ilustrativas não são apresentadas como capturas de um produto.</p>
          </div>
        </div>
      </section>
      <section className="work-browser page-width" aria-label="Explorar projetos">
        <div className="work-filter-wrap">
          <div className="work-filters" role="group" aria-label="Categorias de projetos">
            {categories.map((item) => (
              <button key={item.id} type="button" className="filter-button" aria-pressed={activeCategory === item.id} onClick={() => setActiveCategory(item.id)}>{item.label}</button>
            ))}
          </div>
          <label className="work-status-filter">
            <span className="sr-only">Filtrar por tipo de projeto</span>
            <select value={activeTier} onChange={(event) => setActiveTier(event.target.value)}>
              {tierOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <label className="work-status-filter">
            <span className="sr-only">Filtrar por origem do projeto</span>
            <select value={activeOrigin} onChange={(event) => setActiveOrigin(event.target.value)}>
              {originOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <label className="work-status-filter">
            <span className="sr-only">Filtrar por estado do projeto</span>
            <select value={activeStatus} onChange={(event) => setActiveStatus(event.target.value)}>
              {statusOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <p className="work-count" aria-live="polite">{visibleProjects.length} {visibleProjects.length === 1 ? "projeto" : "projetos"} exibidos</p>
        </div>
        {visibleProjects.length ? (
          <div className="work-list">{visibleProjects.map((project, index) => <ProjectRow key={project.id} project={project} index={index} />)}</div>
        ) : (
          <div className="work-empty" role="status">
            <span className="empty-symbol" aria-hidden="true">∅</span>
            <h2>Nenhum projeto nesta visualização.</h2>
            <p>Este filtro não corresponde aos projetos disponíveis. Limpe os filtros para explorar toda a coleção.</p>
            <button className="button button-dark" type="button" onClick={reset}>Mostrar todos os projetos</button>
          </div>
        )}
        {(activeCategory !== "all" || activeStatus !== "all" || activeTier !== "all" || activeOrigin !== "all") && (
          <button className="work-reset" type="button" onClick={reset}>Limpar filtros ×</button>
        )}
      </section>
    </div>
  );
}
