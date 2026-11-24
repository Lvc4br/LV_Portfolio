import { projects, sortProjects } from "../data/projects.js";
import ProjectGrid from "../components/ui/ProjectGrid.jsx";
import CodePlayground from "../components/ui/CodePlayground.jsx";

export default function Programação() {
  const work = sortProjects(projects.filter((project) => project.area === "code"));

  return (
    <>
      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Programação</span>
            <div>
              <h1 className="section-title">Todos os projetos de programação.</h1>
              <p className="section-copy">
                Os projetos concluídos aparecem primeiro, seguidos por trabalhos em andamento,
                conceitos futuros e materiais de estudo arquivados. Assim, exercícios acadêmicos
                ficam diferenciados de aplicações independentes.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <CodePlayground />
          <ProjectGrid projects={work} />
        </div>
      </section>
    </>
  );
}
