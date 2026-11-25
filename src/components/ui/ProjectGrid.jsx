import { Link } from "react-router-dom";
import { ptBRProjectContent } from "../../data/ptBRProjectContent.js";

export default function ProjectGrid({ projects }) {
  return (
    <div className="work-grid">
      {projects.map((project) => (
        <Link
          className="project-card"
          key={project.id}
          to={`/work/${project.area}/${project.id}`}
        >
          <div className={`project-card__visual ${project.visual}`}>
            {project.image ? (
              <img
                src={project.image}
                alt={ptBRProjectContent[project.id]?.imageAlt || project.imageAlt || `Prévia de ${project.title}`}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className={`project-card__placeholder project-card__placeholder--${project.id}`} aria-hidden="true">
                {ptBRProjectContent[project.id]?.visualLabel || project.visualLabel}
              </div>
            )}
          </div>
          <div className="project-card__body">
            <div>
              <p className="mono">{({ "3D": "3D", Code: "Programação", "Web / UX/UI": "Web / UX/UI", "Java / Console": "Java / Console" }[project.category] ?? project.category)} · {({ Complete: "Concluído", "In progress": "Em andamento", Planned: "Planejado", Archive: "Arquivo", Unspecified: "Etapa não informada" }[project.status] ?? project.status)}</p>
              <h3>{ptBRProjectContent[project.id]?.title || project.title}</h3>
            </div>
            <span className="project-card__arrow" aria-hidden="true">↗</span>
          </div>
          <div className="tag-row">
            {project.tools.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </Link>
      ))}
    </div>
  );
}
