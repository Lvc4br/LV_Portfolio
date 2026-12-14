import { useMemo, useState } from "react";
import { sortProjects } from "../data/projects.js";
import ProjectGrid from "../components/ui/ProjectGrid.jsx";
import useProjectCatalog from "../hooks/useProjectCatalog.js";

const areaFilters = [
  { id: "all", label: "Todas as áreas" },
  { id: "3d", label: "3D" },
  { id: "code", label: "Programação" },
];

const tierFilters = [
  { id: "all", label: "Todos os tipos" },
  { id: "flagship", label: "Projetos principais" },
  { id: "tool", label: "Ferramentas" },
  { id: "study", label: "Estudos" },
];

const statusFilters = [
  { id: "all", label: "Todos" },
  { id: "complete", label: "Concluídos" },
  { id: "progress", label: "Em andamento" },
  { id: "studies", label: "Estudos e planejados" },
];

function matchesStatus(project, status) {
  if (status === "all") return true;
  if (status === "complete") return project.status === "Complete";
  if (status === "progress") return project.status === "In progress";
  return ["Planned", "Archive", "Unspecified"].includes(project.status);
}

export default function Work() {
  const catalog = useProjectCatalog();
  const [activeArea, setActiveArea] = useState("all");
  const [activeStatus, setActiveStatus] = useState("all");
  const [activeTier, setActiveTier] = useState("all");

  const visibleProjects = useMemo(() => {
    const matchingProjects = catalog.filter((project) =>
      (activeArea === "all" || project.area === activeArea) &&
      (activeTier === "all" || project.portfolioTier === activeTier) &&
      matchesStatus(project, activeStatus)
    );

    return sortProjects(matchingProjects);
  }, [catalog, activeArea, activeStatus, activeTier]);

  const resetFilters = () => {
    setActiveArea("all");
    setActiveStatus("all");
    setActiveTier("all");
  };

  return (
    <section className="section work-index">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">01 / Projetos selecionados</span>
          <div>
            <h1 className="section-title">Ideias que ganham forma.</h1>
            <p className="section-copy">
              Explore trabalhos de computação gráfica, desenvolvimento de sistemas e interfaces.
              Combine os filtros para encontrar projetos por área e etapa de desenvolvimento.
            </p>
          </div>
        </div>

        <div className="work-index__toolbar">
          <div className="work-index__filter-groups">
            <div className="work-index__filter-group" role="group" aria-label="Filtrar projetos por área">
              <span className="work-index__filter-label">ÁREA</span>
              <div className="work-index__filters">
                {areaFilters.map((filter) => (
                  <button
                    key={filter.id}
                    className="work-index__filter"
                    type="button"
                    aria-pressed={activeArea === filter.id}
                    onClick={() => setActiveArea(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="work-index__filter-group" role="group" aria-label="Filtrar projetos por tipo">
              <span className="work-index__filter-label">TIPO DE PROJETO</span>
              <div className="work-index__filters">
                {tierFilters.map((filter) => (
                  <button
                    key={filter.id}
                    className="work-index__filter"
                    type="button"
                    aria-pressed={activeTier === filter.id}
                    onClick={() => setActiveTier(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="work-index__filter-group" role="group" aria-label="Filtrar projetos por situação">
              <span className="work-index__filter-label">SITUAÇÃO</span>
              <div className="work-index__filters">
                {statusFilters.map((filter) => (
                  <button
                    key={filter.id}
                    className="work-index__filter"
                    type="button"
                    aria-pressed={activeStatus === filter.id}
                    onClick={() => setActiveStatus(filter.id)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="work-index__result">
            <p className="work-index__count" aria-live="polite" aria-atomic="true">
              {String(visibleProjects.length).padStart(2, "0")} PROJETOS
            </p>
            {(activeArea !== "all" || activeStatus !== "all" || activeTier !== "all") && (
              <button className="work-index__reset" type="button" onClick={resetFilters}>
                Limpar filtros
              </button>
            )}
          </div>
        </div>

        {visibleProjects.length > 0 ? (
          <ProjectGrid projects={visibleProjects} />
        ) : (
          <div className="work-index__empty" role="status">
            <h2>Nenhum projeto encontrado.</h2>
            <p>Não há projetos nesta combinação de área e situação.</p>
            <button className="button" type="button" onClick={resetFilters}>Mostrar todos os projetos</button>
          </div>
        )}
      </div>
    </section>
  );
}
