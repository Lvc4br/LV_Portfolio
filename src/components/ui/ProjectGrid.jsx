import { Link } from "react-router-dom";
import { ptBRProjectContent } from "../../data/ptBRProjectContent.js";

const portfolioTierLabels = { flagship: "Projeto principal", tool: "Ferramenta", study: "Estudo" };

const specialtyLabels = {
  "product-visualization": "Visualização de produto",
  animation: "Animação",
  "technical-visualization": "Visualização técnica",
  "material-lighting": "Materiais e iluminação",
  "wireframe-topology": "Wireframe e topologia",
};

export default function ProjectGrid({ projects, featured = false }) {
  return (
    <div className={`work-grid${featured ? " work-grid--featured" : ""}`}>
      {projects.map((project) => (
        <Link
          className={`project-card${project.id === "tcc-etec" ? " project-card--tcc" : ""}`}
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
              <div
                className={`project-card__placeholder project-card__placeholder--${project.id}${project.id === "tcc-etec" ? " project-card__placeholder--progress" : ""}`}
                aria-hidden={project.id === "tcc-etec" ? undefined : "true"}
              >
                {project.id === "tcc-etec" ? (
                  <>
                    <span className="tcc-placeholder__eyebrow">TCC · NSA 2.0 + PORTAL CPS</span>
                    <strong>Apresentação visual em desenvolvimento</strong>
                    <p>Os protótipos e o processo de criação estão sendo organizados para documentar esta proposta acadêmica.</p>
                    <span className="tcc-placeholder__status">PROPOSTA ACADÊMICA · PROTÓTIPOS EM DESENVOLVIMENTO</span>
                  </>
                ) : (
                  ptBRProjectContent[project.id]?.visualLabel || project.visualLabel
                )}
              </div>
            )}
          </div>
          <div className="project-card__body">
            <div>
              <p className="mono">{({ "3D": "3D", Code: "Programação", "Web / UX/UI": "Web / UX/UI", "Java / Console": "Java / Console" }[project.apiCategory || project.category] ?? (project.apiCategory || project.category))} · {portfolioTierLabels[project.portfolioTier] || "Estudo"} · {({ Complete: "Concluído", "In progress": "Em andamento", Planned: "Planejado", Archive: "Arquivo", Unspecified: "Etapa não informada" }[project.status] ?? project.status)}</p>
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
