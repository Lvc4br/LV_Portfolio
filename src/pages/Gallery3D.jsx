import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useProjectCatalog from "../hooks/useProjectCatalog.js";
import ProjectGrid from "../components/ui/ProjectGrid.jsx";
import ThreeJSViewer from "../components/sections/ThreeJSViewer.jsx";
import cubeModelUrl from "../../assets/cubo.glb?url";

const specialtyLabels = {
  "product-visualization": "Visualização de produto",
  animation: "Animação",
  "technical-visualization": "Visualização técnica",
  "material-lighting": "Materiais e iluminação",
  "wireframe-topology": "Wireframe e topologia",
};

const disciplines = [
  { id: "modelagem", number: "01", title: "Modelagem", text: "Construção de formas, proporções e detalhes de produtos e objetos.", projectIds: ["atem-mini-pro", "handheld-console", "colosseum"] },
  { id: "materiais", number: "02", title: "Materiais", text: "Estudos de superfícies, aparência, reflexos e leitura visual dos materiais.", projectIds: ["atem-mini-pro", "coca-cola-bottle", "jewelry"] },
  { id: "iluminacao", number: "03", title: "Iluminação", text: "Uso de luz, contraste e sombras para destacar forma, profundidade e atmosfera.", projectIds: ["coca-cola-bottle", "planetary-scene", "laser-study"] },
  { id: "ambientes", number: "04", title: "Ambientes e composição", text: "Organização espacial, enquadramento e construção de cenas com intenção visual.", projectIds: ["planetary-scene", "colosseum", "laser-study"] },
  { id: "procedural", number: "05", title: "Procedural 3D", text: "Área de estudo para processos reproduzíveis e Geometry Nodes. Os exemplos serão ampliados conforme houver projetos documentados.", projectIds: [] },
  { id: "visualizacao", number: "06", title: "Visualização", text: "Apresentação de produtos e cenas por meio de câmeras, renderização e narrativa visual.", projectIds: ["atem-mini-pro", "handheld-console", "planetary-scene"] },
];

export default function Gallery3D() {
  const catalog = useProjectCatalog();
  const workProjects = useMemo(() => catalog.filter((project) => project.area === "3d"), [catalog]);
  const [activeSpecialty, setActiveSpecialty] = useState("all");
  const availableSpecialties = useMemo(() => Object.keys(specialtyLabels).filter((specialty) =>
    workProjects.some((project) => project.specialties?.includes(specialty))
  ), [workProjects]);
  const visibleProjects = useMemo(
    () => workProjects.filter((project) =>
      activeSpecialty === "all" || project.specialties?.includes(activeSpecialty)
    ),
    [activeSpecialty, workProjects]
  );

  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (!id) return;
    const frame = window.requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" })
    );
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return (
    <>
      <section className="section" id="3D">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">3D / VISUALIZAÇÃO</span>
            <div>
              <h1 className="section-title">Conhecimento aplicado em projetos visuais.</h1>
              <p className="section-copy">Explore cada disciplina, entenda o que ela envolve e veja trabalhos relacionados. Áreas sem exemplos publicados são identificadas como estudos em expansão.</p>
            </div>
          </div>
          <nav className="discipline-index" aria-label="Navegar pelas áreas de 3D">
            {disciplines.map((item) => <a key={item.id} href={`#${item.id}`}><span>{item.number}</span>{item.title}</a>)}
          </nav>
        </div>
      </section>

      <section className="section discipline-list">
        <div className="container">
          {disciplines.map((item) => {
            const related = workProjects.filter((project) => item.projectIds.includes(project.id));
            return (
              <article className="discipline-card" id={item.id} key={item.id}>
                <div className="discipline-card__intro">
                  <span className="eyebrow">{item.number} / ÁREA DE 3D</span>
                  <h2>{item.title}</h2>
                  <p>{item.text}</p>
                </div>
                {related.length ? (
                  <div className="discipline-card__projects">
                    <span className="eyebrow">PROJETOS RELACIONADOS</span>
                    {related.map((project) => <Link key={project.id} to={`/work/3d/${project.id}`}>{project.apiTitle || project.title}<span aria-hidden="true">↗</span></Link>)}
                  </div>
                ) : (
                  <p className="discipline-card__note">Ainda não há um estudo específico publicado nesta área. Esta seção será atualizada quando houver registros visuais do processo.</p>
                )}
              </article>
            );
          })}
        </div>
      </section>


      <section className="section three-d__viewer-section" aria-labelledby="3d-viewer-title">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">BLENDER / THREE.JS</span>
            <div>
              <h2 className="section-title" id="3d-viewer-title">Visualização 3D interativa.</h2>
              <p className="section-copy">Modelo de teste para validar carregamento, geometria, iluminação e navegação em tempo real.</p>
            </div>
          </div>
          <ThreeJSViewer modelUrl={cubeModelUrl} modelTitle="Cubo de teste" compact autoStart />
        </div>
      </section>

      <section className="section work-index work-index--3d" aria-labelledby="3d-projects-title">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">PORTFÓLIO TÉCNICO</span>
            <div>
              <h2 className="section-title" id="3d-projects-title">Projetos por especialidade.</h2>
              <p className="section-copy">Filtre os trabalhos pelas competências técnicas que estão documentadas em cada projeto. Um projeto pode aparecer em mais de uma especialidade.</p>
            </div>
          </div>
          <div className="work-index__toolbar">
            <div className="work-index__filter-groups">
              <div className="work-index__filter-group" role="group" aria-label="Filtrar projetos 3D por especialidade">
                <span className="work-index__filter-label">ESPECIALIDADE TÉCNICA</span>
                <div className="work-index__filters">
                  <button className="work-index__filter" type="button" aria-pressed={activeSpecialty === "all"} onClick={() => setActiveSpecialty("all")}>Todas</button>
                  {availableSpecialties.map((specialty) => (
                    <button className="work-index__filter" type="button" key={specialty} aria-pressed={activeSpecialty === specialty} onClick={() => setActiveSpecialty(specialty)}>
                      {specialtyLabels[specialty]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="work-index__result">
              <p className="work-index__count" aria-live="polite" aria-atomic="true">{String(visibleProjects.length).padStart(2, "0")} PROJETOS</p>
              {activeSpecialty !== "all" && <button className="work-index__reset" type="button" onClick={() => setActiveSpecialty("all")}>Limpar filtro</button>}
            </div>
          </div>
          {visibleProjects.length ? (
            <ProjectGrid projects={visibleProjects} />
          ) : (
            <div className="work-index__empty" role="status">
              <h3>Nenhum projeto encontrado.</h3>
              <p>Não há projetos publicados nesta especialidade.</p>
              <button className="button" type="button" onClick={() => setActiveSpecialty("all")}>Mostrar todos os projetos</button>
            </div>
          )}
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="featured-project">
            <span className="eyebrow">FERRAMENTAS / ASSET LIBRARY</span>
            <h2>Explore modelos 3D em tempo real.</h2>
            <p>Importe arquivos GLB, organize metadados e experimente uma biblioteca local de assets com visualização Three.js.</p>
            <Link className="button button--solid" to="/biblioteca-3d">Abrir biblioteca 3D <span aria-hidden="true">↗</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}
