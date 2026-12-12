import { Link } from "react-router-dom";
import { sortProjects } from "../data/projects.js";
import useProjectCatalog from "../hooks/useProjectCatalog.js";
import ProjectGrid from "../components/ui/ProjectGrid.jsx";
import CodePlayground from "../components/ui/CodePlayground.jsx";

export default function Programming() {
  const catalog = useProjectCatalog();
  const work = sortProjects(catalog.filter((project) => project.area === "code"));

  return (
    <>
      <section className="section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Programação</span>
            <div>
              <h1 className="section-title">Todos os projetos de programação.</h1>
              <p className="section-copy">
                Os projetos concluídos aparecem primeiro, seguidos pelos trabalhos em andamento,
                conceitos futuros e materiais de estudo arquivados. Assim, os exercícios
                acadêmicos ficam separados das aplicações independentes.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <section className="code-intro" aria-labelledby="code-intro-title"><span className="eyebrow">COMO EXPLORAR</span><h2 id="code-intro-title">Não precisa saber programar para experimentar.</h2><p>Comece pela demonstração pronta, altere um texto ou uma cor e veja o resultado. Se quiser aprofundar, abra o editor e explore o código. Cada exemplo é independente e executado em um quadro isolado.</p><ol><li><strong>Entenda:</strong> leia o objetivo do exemplo.</li><li><strong>Experimente:</strong> use os controles da prévia.</li><li><strong>Explore:</strong> edite o código e execute novamente.</li></ol></section><CodePlayground /><section className="nexo-callout"><div><span className="eyebrow">PROJETO EM EVOLUÇÃO</span><h2>Nexo Analytics</h2><p>Uma plataforma de telemetria para aplicações web, com dashboard em React, API Python/FastAPI e SDK de eventos. Conheça a arquitetura, o escopo atual e o que ainda está em desenvolvimento.</p></div><Link className="button button--solid" to="/work/code/nexo-analytics">Explorar Nexo ↗</Link></section><div className="section-head"><span className="eyebrow">CATÁLOGO</span><div><h2 className="section-title">Projetos e estudos de código</h2><p className="section-copy">Trabalhos concluídos, projetos em evolução e exercícios acadêmicos, com seus respectivos estágios identificados.</p></div></div><ProjectGrid projects={work} />
        </div>
      </section>
    </>
  );
}
