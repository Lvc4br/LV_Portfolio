import { Link } from "react-router-dom";
import { projects } from "../../data/projects.js";
import { ptBRProjectContent } from "../../data/ptBRProjectContent.js";

const featured = projects.find((project) => project.id === "tcc-etec");
const selectedIds = ["planetary-scene", "engineering-platform", "laser-study", "atem-mini-pro"];
const selected = selectedIds.map((id) => projects.find((project) => project.id === id)).filter(Boolean);

const collections = [
  { title: "3D & Arte Digital", description: "Composição, escala, luz e construção visual.", to: "/work/3d" },
  { title: "Software & Engenharia", description: "Interfaces, protótipos e experiências digitais estruturadas.", to: "/work/software" },
  { title: "Technical Art", description: "Questões visuais exploradas na fronteira com a tecnologia.", to: "/work/3d" },
  { title: "Experimentos", description: "Processos, referências e investigações em desenvolvimento.", to: "/work" },
];

function ProjectCard({ project, index }) {
  const title = ptBRProjectContent[project.id]?.title || project.title;
  const description = ptBRProjectContent[project.id]?.description || project.description;
  return (
    <article className={`editorial-project editorial-project-${index + 1}`}>
      <Link to={`/work/${project.area}/${project.id}`} className="editorial-project__visual" aria-label={`Abrir projeto ${title}`}>
        {project.image ? <img src={project.image} alt={project.imageAlt || title} loading="lazy" decoding="async" /> : <span>{project.visualLabel || "Visual study"}</span>}
        <span className="editorial-project__index">{project.number || String(index + 1).padStart(2, "0")}</span>
      </Link>
      <div className="editorial-project__copy">
        <div className="editorial-project__meta"><span>{project.category}</span><span>{project.status === "Complete" ? "Concluído" : project.status === "In progress" ? "Em andamento" : project.status}</span></div>
        <h3><Link to={`/work/${project.area}/${project.id}`}>{title}</Link></h3>
        <p>{description}</p>
        <Link className="editorial-project__link" to={`/work/${project.area}/${project.id}`}>Ver projeto <span aria-hidden="true">↗</span></Link>
      </div>
    </article>
  );
}

export default function Highlights() {
  return (
    <>
      {featured && (
        <section id="featured-work" className="featured-case section">
          <div className="container">
            <div className="featured-case__header">
              <span className="eyebrow" >TCC em destaque</span>
              <span>Proposta em planejamento · Aprovação acadêmica pendente</span>
            </div>
            <Link to={`/work/${featured.area}/${featured.id}`} className="featured-case__link">
              <div className="featured-case__image">
                {featured.image ? <img src={featured.image} alt={featured.imageAlt || featured.title} loading="lazy" /> : <div className="featured-case__placeholder">PORTAL CPS / NSA 2.0 EM BREVE</div>}
                <span>TCC / 01</span>
              </div>
              <div className="featured-case__copy">
                <div><p className="eyebrow">{featured.category === "Code" ? "Programação" : featured.category} / Proposta</p><h2>{ptBRProjectContent[featured.id]?.title || featured.title}</h2></div>
                <div><p>{ptBRProjectContent[featured.id]?.description || featured.description}</p><span className="featured-case__cta">Ver TCC <b aria-hidden="true">↗</b></span></div>
              </div>
            </Link>
            <div className="featured-case__disclosure"><strong>Escopo e situação acadêmica.</strong><p>Proposta da equipe para um ecossistema com NSA 2.0, voltado à gestão e ao acompanhamento escolar, e Portal CPS, destinado à apresentação pública de unidades, projetos, portfólios e iniciativas educacionais. O tema ainda depende de validação formal pela ETEC; os protótipos e a visão ampliada não representam um sistema institucional integrado ou em produção.</p></div>
          </div>
        </section>
      )}
      <section id="work" className="section selected-work">
        <div className="container">
          <div className="selected-work__intro">
            <div><span className="eyebrow">Trabalhos selecionados</span><h2 className="section-title">Diferentes questões. Uma prática conectada.</h2><p className="section-copy">Estudos visuais, software em evolução e experimentações. Cada projeto apresenta seu escopo e estado atual.</p></div>
            <Link className="selected-work__all" to="/work" aria-label="Ver todos os projetos">Ver todos os projetos <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="editorial-projects">{selected.map((project, index) => <ProjectCard key={project.id} project={project} index={index} />)}</div>
        </div>
      </section>
      <section className="collections-section section">
        <div className="container">
          <div className="collections-section__heading"><span className="eyebrow">Coleções</span><h2 className="section-title">Um ateliê com diferentes formas de pensar.</h2><p className="section-copy">O trabalho transita entre imagem, sistemas e investigação.</p></div>
          <div className="collection-list">{collections.map((item, index) => <Link key={item.title} to={item.to} className="collection-row"><span className="collection-row__number">0{index + 1}</span><strong>{item.title}</strong><span>{item.description}</span><b aria-hidden="true">↗</b></Link>)}</div>
        </div>
      </section>
    </>
  );
}
