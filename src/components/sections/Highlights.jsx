import { Link } from "react-router-dom";
import { projects } from "../../data/projects.js";
import ProjectGrid from "../ui/ProjectGrid.jsx";

export default function Highlights() {
  // Balance the two core pillars of the portfolio instead of repeating only 3D studies.
  const featuredIds = [
    "engineering-platform",
    "sfi",
    "atem-mini-pro",
    "planetary-scene",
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
            <h2 className="section-title">Software e computação gráfica, apresentados pelo trabalho real.</h2>
            <p className="section-copy">
              Uma seleção equilibrada entre sistemas em desenvolvimento e estudos 3D concluídos.
              Cada projeto informa seu estágio atual e leva aos registros técnicos e visuais disponíveis.
            </p>
          </div>
        </div>
        <ProjectGrid projects={highlights} />
        <Link to="/work" className="more">Ver todos os projetos</Link>
      </div>
    </section>
  );
}
