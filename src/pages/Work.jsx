import { useMemo, useState } from "react";
import { projects, sortProjects } from "../data/projects.js";
import ProjectGrid from "../components/ui/ProjectGrid.jsx";

const filters = [
  { id: "all", label: "Todos os projetos" },
  { id: "3d", label: "3D" },
  { id: "code", label: "Programação e UX" },
];

export default function Work() {
  const [activeFilter, setActiveFilter] = useState("all");
  const visibleProjects = useMemo(() => {
    const matchingProjects = activeFilter === "all"
      ? projects
      : projects.filter((project) => project.area === activeFilter);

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
                Uma coleção de projetos de 3D, programação e interfaces. Explore
                trabalhos concluídos, estudos em andamento e o processo por trás de cada
                resultado.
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
