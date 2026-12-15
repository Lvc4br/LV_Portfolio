import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { sortProjects } from "../data/projects.js";
import ProjectGrid from "../components/ui/ProjectGrid.jsx";
import useProjectCatalog from "../hooks/useProjectCatalog.js";

const areaFilters = [
  { id: "all", label: "Todas" },
  { id: "3d", label: "3D" },
  { id: "code", label: "Software" },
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

function matchesQuery(project, query) {
  if (!query) return true;
  const searchable = [
    project.title,
    project.description,
    project.category,
    ...(project.tools ?? []),
    ...(project.specialties ?? []),
  ].filter(Boolean).join(" ").toLocaleLowerCase("pt-BR");
  return searchable.includes(query);
}

export default function Work() {
  const catalog = useProjectCatalog();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedArea = searchParams.get("area");
  const activeArea = ["3d", "code"].includes(requestedArea) ? requestedArea : "all";
  const [query, setQuery] = useState("");
  const [activeStatus, setActiveStatus] = useState("all");
  const [activeTier, setActiveTier] = useState("all");
  const normalizedQuery = query.trim().toLocaleLowerCase("pt-BR");

  const visibleProjects = useMemo(() => {
    const matchingProjects = catalog.filter((project) =>
      (activeArea === "all" || project.area === activeArea) &&
      (activeTier === "all" || project.portfolioTier === activeTier) &&
      matchesStatus(project, activeStatus) &&
      matchesQuery(project, normalizedQuery)
    );

    return sortProjects(matchingProjects);
  }, [catalog, activeArea, activeStatus, activeTier, normalizedQuery]);

  const changeArea = (area) => {
    const next = new URLSearchParams(searchParams);
    if (area === "all") next.delete("area");
    else next.set("area", area);
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setQuery("");
    setActiveStatus("all");
    setActiveTier("all");
    const next = new URLSearchParams(searchParams);
    next.delete("area");
    setSearchParams(next, { replace: true });
  };

  const hasFilters = activeArea !== "all" || activeStatus !== "all" || activeTier !== "all" || normalizedQuery;

  return (
    <section className="section work-index">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">01 / Catálogo de projetos</span>
          <div>
            <h1 className="section-title">Ideias que ganham forma.</h1>
            <p className="section-copy">
              Explore projetos de computação gráfica, desenvolvimento de sistemas e tecnologia criativa.
              Comece por uma área ou pesquise diretamente pelo trabalho que deseja conhecer.
            </p>
          </div>
        </div>

        <div className="work-index__discovery">
          <label className="work-index__search">
            <span className="work-index__filter-label">ENCONTRE UM PROJETO</span>
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Pesquisar por nome, tecnologia ou assunto…"
              aria-label="Pesquisar projetos por nome, tecnologia ou assunto"
            />
          </label>
          <div className="work-index__filter-group" role="group" aria-label="Explorar projetos por área">
            <span className="work-index__filter-label">EXPLORAR POR ÁREA</span>
            <div className="work-index__filters">
              {areaFilters.map((filter) => (
                <button
                  key={filter.id}
                  className="work-index__filter"
                  type="button"
                  aria-pressed={activeArea === filter.id}
                  onClick={() => changeArea(filter.id)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <details className="work-index__advanced">
          <summary>Refinar resultados <span aria-hidden="true">＋</span></summary>
          <div className="work-index__advanced-content">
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
        </details>

        <div className="work-index__result">
          <p className="work-index__count" aria-live="polite" aria-atomic="true">
            {String(visibleProjects.length).padStart(2, "0")} PROJETOS
          </p>
          {hasFilters && (
            <button className="work-index__reset" type="button" onClick={resetFilters}>
              Limpar filtros
            </button>
          )}
        </div>

        {visibleProjects.length > 0 ? (
          <ProjectGrid projects={visibleProjects} />
        ) : (
          <div className="work-index__empty" role="status">
            <h2>Nenhum projeto encontrado.</h2>
            <p>Tente outro termo ou remova alguns filtros para ampliar a busca.</p>
            <button className="button" type="button" onClick={resetFilters}>Mostrar todos os projetos</button>
          </div>
        )}
      </div>
    </section>
  );
}
