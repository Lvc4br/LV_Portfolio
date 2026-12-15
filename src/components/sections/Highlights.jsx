import { Link } from "react-router-dom";
import { projects } from "../../data/projects.js";
import ProjectGrid from "../ui/ProjectGrid.jsx";

export default function Highlights() {
  // A deliberately small selection: two strong 3D studies, the academic
  // flagship, and a substantive engineering-software project. The complete
  // catalogue remains available on /work.
  const featuredIds = [
    "tcc-etec",
    "atem-mini-pro",
    "planetary-scene",
    "engineering-platform",
  ];
  const highlights = featuredIds
    .map((id) => projects.find((project) => project.id === id))
    .filter(Boolean);

  return (
    <section id="work" className="section work">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">01 / Projetos selecionados</span>
          <div>
            <h2 className="section-title">Ideias transformadas em sistemas, experiências e imagens.</h2>
            <p className="section-copy">
              Uma seleção enxuta entre computação gráfica 3D, desenvolvimento de software
              e pesquisa aplicada. O TCC aparece em primeiro plano; cada projeto mantém
              seu estágio real de desenvolvimento e suas evidências.
            </p>
          </div>
        </div>
        <ProjectGrid projects={highlights} featured />
        <Link to="/work" className="more">Explorar todo o catálogo</Link>
      </div>
    </section>
  );
}
