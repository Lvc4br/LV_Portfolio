import { architectureByProject } from "../../data/projectArchitecture.js";

export default function ProjectArchitecture({ projectId, projectTitle }) {
  const architecture = architectureByProject[projectId];
  if (!architecture) return null;

  return (
    <section id="project-architecture" className="project-architecture" aria-label={`Diagrama de arquitetura do projeto ${projectTitle || projectId}`}>
      <div className="project-architecture__heading">
        <div>
          <span className="eyebrow">VISÃO TÉCNICA / FLUXO DO SISTEMA</span>
          <h2>{architecture.title}</h2>
        </div>
        <span className="project-architecture__status">{architecture.status}</span>
      </div>
      <ol className="project-architecture__flow">
        {architecture.nodes.map((node, index) => (
          <li className="project-architecture__node" key={node.title}>
            <span className="project-architecture__number">{String(index + 1).padStart(2, "0")}</span>
            <strong>{node.title}</strong>
            <p>{node.detail}</p>
          </li>
        ))}
      </ol>
      <p className="project-architecture__note">{architecture.note}</p>
    </section>
  );
}
