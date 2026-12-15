import { Link } from "react-router-dom";
import { projects } from "../../data/projects.js";
import ProjectGrid from "../ui/ProjectGrid.jsx";

export default function Highlights() {
  // Balance visual evidence with substantive software and collaborative work.
  // These entries are grounded in the local project catalog and retain their
  // individual status labels, so works in progress are never presented as finished.
  const featuredIds = [
    "atem-mini-pro",
    "estufa-inteligente",
    "sfi",
    "engineering-platform",
  ];
  const highlights = featuredIds
    .map((id) => projects.find((project) => project.id === id))
    .filter(Boolean);

  return (
    <section id="work" className="section work">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">01 / Projetos</span>
          <div>
            <h2 className="section-title">Trabalho real, processo documentado e evolução visível.</h2>
            <p className="section-copy">
              Uma seleção que reúne visualização 3D, um projeto educacional colaborativo
              e sistemas em desenvolvimento. O status de cada trabalho indica sua etapa atual.
            </p>
          </div>
        </div>
        <ProjectGrid projects={highlights} />
        <Link to="/work" className="more">Explorar todo o catálogo</Link>
      </div>
    </section>
  );
}
