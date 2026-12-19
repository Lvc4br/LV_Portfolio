import { Link } from "react-router-dom";
import { projects } from "../../data/projects.js";
import ProjectGrid from "../ui/ProjectGrid.jsx";

export default function Highlights() {
  const tcc = projects.find((project) => project.id === "tcc-etec");
  const featuredIds = ["atem-mini-pro", "planetary-scene", "engineering-platform"];
  const highlights = featuredIds
    .map((id) => projects.find((project) => project.id === id))
    .filter(Boolean);

  return (
    <section id="work" className="section work">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Projetos selecionados</span>
          <div>
            <h2 className="section-title">Ideias transformadas em sistemas, experiências e imagens.</h2>
            <p className="section-copy">
              O trabalho acadêmico de maior escopo ganha uma apresentação própria.
              Abaixo, uma seleção complementar entre computação gráfica 3D,
              desenvolvimento de software e pesquisa aplicada.
            </p>
          </div>
        </div>

        {tcc && (
          <Link
            to={`/work/${tcc.area}/${tcc.id}`}
            className="tcc-feature"
            aria-label={`Conheça o projeto acadêmico ${tcc.title}`}
          >
            <div className="tcc-feature__visual" aria-hidden="true">
              <span className="tcc-feature__visual-label">NSA 2.0 <i>+</i> PORTAL CPS</span>
              <div className="tcc-feature__visual-mark">
                <span>ECOSSISTEMA</span>
                <strong>Digital</strong>
                <span>EDUCAÇÃO · TECNOLOGIA · COMUNIDADE</span>
              </div>
              <span className="tcc-feature__visual-note">IDENTIDADE VISUAL EM DESENVOLVIMENTO</span>
            </div>

            <div className="tcc-feature__content">
              <p className="tcc-feature__eyebrow">Projeto acadêmico em destaque · TCC</p>
              <h3>{tcc.title}</h3>
              <p className="tcc-feature__description">
                {tcc.description}
              </p>
              <div className="tcc-feature__scope">
                <span>NSA 2.0</span>
                <span>Portal CPS</span>
                <span>Dois produtos complementares</span>
              </div>
              <div className="tcc-feature__footer">
                <span className="tcc-feature__status">Proposta acadêmica · protótipos em desenvolvimento</span>
                <span className="tcc-feature__link">Explorar o estudo de caso <b aria-hidden="true">↗</b></span>
              </div>
            </div>
          </Link>
        )}

        <div className="work-selection-heading">
          <span className="eyebrow">Outros trabalhos selecionados</span>
          <span>3D · SOFTWARE · ENGINEERING</span>
        </div>
        <ProjectGrid projects={highlights} featured />
        <Link to="/work" className="more">Explorar todo o catálogo</Link>
      </div>
    </section>
  );
}
