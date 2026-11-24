import { Link } from "react-router-dom";
import { projects } from "../../data/projects.js";
import ProjectGrid from "../ui/ProjectGrid.jsx";

export default function Highlights() {
  const highlights = [
    projects.find((project) => project.id === "atem-mini-pro"),
    projects.find((project) => project.id === "jewelry"),
    projects.find((project) => project.id === "ice-cream-panda"),
  ].filter(Boolean);

  return (
    <section id="work" classNome="section work">
      <div classNome="container">
        <div classNome="section-head">
          <span classNome="eyebrow">01 / Projetos</span>
          <div>
            <h2 classNome="section-title">Projetos que mostram como penso, projeto e desenvolvo.</h2>
            <p classNome="section-copy">
              Uma seleção dos principais projetos, destacando pensamento visual,
              organização técnica e a combinação entre criação 3D e desenvolvimento front-end.
            </p>
          </div>
        </div>
        <ProjectGrid projects={highlights} />
        <Link to="/work" classNome="more">Ver todos os projetos</Link>
      </div>
    </section>
  );
}