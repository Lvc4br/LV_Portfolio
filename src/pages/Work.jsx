import { useMemo, useState } from "react";
import { projects, sortProjects } from "../data/projects.js";
import ProjectGrid from "../components/ui/ProjectGrid.jsx";

const filters = [
  { id: "all", label: "Todos" },
  { id: "complete", label: "Concluídos" },
  { id: "progress", label: "Em andamento" },
  { id: "studies", label: "Estudos e planejados" },
];

export default function Work() {
  const [activeFilter, setActiveFilter] = useState("all");
  const visibleProjects = useMemo(() => {
    const matchingProjects = projects.filter((project) => {
      if (activeFilter === "all") return true;
      if (activeFilter === "complete") return project.status === "Complete";
      if (activeFilter === "progress") return project.status === "In progress";
      return ["Planned", "Archive", "Unspecified"].includes(project.status);
    });

    return sortProjects(matchingProjects);
  }, [activeFilter]);

  return (
    <>
      <section className="section work-index">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">01 / Projetos selecionados</span>
            <div>
              <h1 className="section-title">Ideias que ganham forma.</h1>
              <p className="section-copy">
                Uma coleção completa de projetos de 3D, programação e interfaces. Use os filtros para explorar o estágio de cada trabalho; os atalhos 3D e Código da navegação separam as áreas.
              </p>
            </div>
          </div>

          <div className="work-index__toolbar">
            <div className="work-index__filters" role="group" aria-label="Filtrar projetos">
              {filters.map((filter) => (
                <button
                  key={filter.id}
                  className="work-index__filter"
                  type="button"
                  aria-pressed={activeFilter === filter.id}
                  onClick={() => setActiveFilter(filter.id)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
            <p className="work-index__count" aria-live="polite" aria-atomic="true">
              {String(visibleProjects.length).padStart(2, "0")} PROJETOS
            </p>
          </div>

          <ProjectGrid projects={visibleProjects} />
        </div>
      </section>
    </>
  );
}
