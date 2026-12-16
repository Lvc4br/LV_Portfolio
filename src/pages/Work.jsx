import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { sortProjects } from "../data/projects.js";
import useProjectCatalog from "../hooks/useProjectCatalog.js";
import { ptBRProjectContent } from "../data/ptBRProjectContent.js";

const categories = [
  { id: "all", label: "All work" },
  { id: "3d-digital-art", label: "3D & Digital Art" },
  { id: "software-engineering", label: "Software & Engineering" },
  { id: "technical-art", label: "Technical Art" },
  { id: "experiments", label: "Experiments" },
];
const tierOptions = [
  { id: "all", label: "All project types" },
  { id: "flagship", label: "Main projects" },
  { id: "tool", label: "Tools" },
  { id: "study", label: "Studies" },
];
const statusOptions = [
  { id: "all", label: "All states" },
  { id: "Complete", label: "Complete" },
  { id: "In progress", label: "In progress" },
  { id: "Planned", label: "Planned" },
  { id: "Archive", label: "Archive" },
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
      <Link to={destination} className="work-list-visual" aria-label={`Open ${title}`}>
        {image ? (
          <img src={image} alt={project.imageAlt || title} loading={index === 0 ? "eager" : "lazy"} decoding="async" />
        ) : (
          <div className="work-list-placeholder">{project.visualLabel || "Visual study"}</div>
        )}
        <span className="work-list-index">{project.number || String(index + 1).padStart(2, "0")}</span>
      </Link>
      <div className="work-list-copy">
        <div className="project-meta-line">
          <span>{categories.find((item) => item.id === getCategory(project))?.label}</span>
          <span className="status-dot">{project.status}</span>
        </div>
        <p className="project-kicker">{project.category} / {project.portfolioTier || "Project"}</p>
        <h2><Link to={destination}>{title}</Link></h2>
        <p>{description}</p>
        <Link className="text-link" to={destination}>Read the project <span aria-hidden="true">↗</span></Link>
      </div>
    </article>
  );
}

export default function Work() {
  const catalog = useProjectCatalog();
  const [activeCategory, setActiveCategory] = useState("all");
  const [activeStatus, setActiveStatus] = useState("all");
  const [activeTier, setActiveTier] = useState("all");

  const visibleProjects = useMemo(() => sortProjects(catalog.filter((project) =>
    (activeCategory === "all" || getCategory(project) === activeCategory) &&
    (activeStatus === "all" || project.status === activeStatus) &&
    (activeTier === "all" || project.portfolioTier === activeTier)
  )), [catalog, activeCategory, activeStatus, activeTier]);

  const reset = () => {
    setActiveCategory("all");
    setActiveStatus("all");
    setActiveTier("all");
  };

  return (
    <div className="editorial-page">
      <section className="work-intro page-width">
        <p className="eyebrow">Work index / Selected studies &amp; prototypes</p>
        <div className="work-intro-grid">
          <h1>A practice<br /><em>in progress.</em></h1>
          <div>
            <p>Projects across visual creation, software and Technical Art—connected by curiosity and a careful approach to how things are made.</p>
            <p className="work-intro-note">Every project is labelled by its actual state. Illustrative visuals are not presented as product screenshots.</p>
          </div>
        </div>
      </section>
      <section className="work-browser page-width" aria-label="Browse projects">
        <div className="work-filter-wrap">
          <div className="work-filters" role="group" aria-label="Project categories">
            {categories.map((item) => (
              <button key={item.id} type="button" className="filter-button" aria-pressed={activeCategory === item.id} onClick={() => setActiveCategory(item.id)}>{item.label}</button>
            ))}
          </div>
          <label className="work-status-filter">
            <span className="sr-only">Filter by project type</span>
            <select value={activeTier} onChange={(event) => setActiveTier(event.target.value)}>
              {tierOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <label className="work-status-filter">
            <span className="sr-only">Filter by project state</span>
            <select value={activeStatus} onChange={(event) => setActiveStatus(event.target.value)}>
              {statusOptions.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
            </select>
          </label>
          <p className="work-count" aria-live="polite">{visibleProjects.length} {visibleProjects.length === 1 ? "project" : "projects"} in view</p>
        </div>
        {visibleProjects.length ? (
          <div className="work-list">{visibleProjects.map((project, index) => <ProjectRow key={project.id} project={project} index={index} />)}</div>
        ) : (
          <div className="work-empty" role="status">
            <span className="empty-symbol" aria-hidden="true">∅</span>
            <h2>No projects in this view.</h2>
            <p>This filter does not match the current collection. Reset the view to explore every project.</p>
            <button className="button button-dark" type="button" onClick={reset}>Show all work</button>
          </div>
        )}
        {(activeCategory !== "all" || activeStatus !== "all" || activeTier !== "all") && (
          <button className="work-reset" type="button" onClick={reset}>Reset filters ×</button>
        )}
      </section>
    </div>
  );
}
