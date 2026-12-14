import { Link } from "react-router-dom";
import { ptBRProjectContent } from "../../data/ptBRProjectContent.js";
import { architectureByProject } from "../../data/projectArchitecture.js";

const portfolioTierLabels = { flagship: "Projeto principal", tool: "Ferramenta", study: "Estudo" };

const specialtyLabels = {
  "product-visualization": "Visualização de produto",
  animation: "Animação",
  "technical-visualization": "Visualização técnica",
  "material-lighting": "Materiais e iluminação",
  "wireframe-topology": "Wireframe e topologia",
};

const categoryLabels = {
  "3D": "3D",
  Code: "Programação",
  "Web / UX/UI": "Web / UX/UI",
  "Java / Console": "Java / Console",
};

const statusLabels = {
  Complete: "Concluído",
  "In progress": "Em andamento",
  Planned: "Planejado",
  Archive: "Arquivo",
  Unspecified: "Etapa não informada",
};

function TechnicalPreview({ project }) {
  const architecture = architectureByProject[project.id];
  if (!architecture) {
    return (
      <div className={`project-card__placeholder project-card__placeholder--${project.id}`} aria-hidden="true">
        {ptBRProjectContent[project.id]?.visualLabel || project.visualLabel}
      </div>
    );
  }

  const nodes = architecture.nodes.slice(0, 4);
  const remaining = architecture.nodes.length - nodes.length;

  return (
    <div className="project-card__architecture" aria-hidden="true">
      <div className="project-card__architecture-heading">
        <span>MAPA TÉCNICO / {architecture.status}</span>
        <strong>{architecture.title}</strong>
      </div>
      <ol>
        {nodes.map((node, index) => (
          <li key={node.title}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <strong>{node.title}</strong>
            <small>{node.detail}</small>
          </li>
        ))}
      </ol>
      {remaining > 0 && <span className="project-card__architecture-more">+ {remaining} etapas documentadas</span>}
    </div>
  );
}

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
            {(project.apiImage || project.image) ? (
              <img
                src={project.apiImage || project.image}
                alt={project.apiImage ? (project.imageAlt || `Imagem publicada do projeto ${project.apiTitle || project.title}`) : (ptBRProjectContent[project.id]?.imageAlt || project.imageAlt || `Prévia de ${project.title}`)}
                loading="lazy"
                decoding="async"
              />
            ) : (
              <TechnicalPreview project={project} />
            )}
          </div>
          <div className="project-card__body">
            <div>
              <p className="mono">{categoryLabels[project.apiCategory || project.category] ?? (project.apiCategory || project.category)} · {portfolioTierLabels[project.portfolioTier] || "Estudo"} · {statusLabels[project.status] ?? project.status}</p>
              <h3>{project.apiTitle || ptBRProjectContent[project.id]?.title || project.title}</h3>
            </div>
            <span className="project-card__arrow" aria-hidden="true">↗</span>
          </div>
          {project.specialties?.length > 0 && (
            <div className="project-card__specialties" aria-label="Especialidades documentadas">
              {project.specialties.map((specialty) => (
                <span key={specialty}>{specialtyLabels[specialty] || specialty}</span>
              ))}
            </div>
          )}
          <div className="tag-row">
            {project.tools.map((tool) => <span key={tool}>{tool}</span>)}
          </div>
        </Link>
      ))}
    </div>
  );
}
