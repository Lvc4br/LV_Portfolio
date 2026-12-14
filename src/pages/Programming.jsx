import { sortProjects } from "../data/projects.js";
import useProjectCatalog from "../hooks/useProjectCatalog.js";
import ProjectGrid from "../components/ui/ProjectGrid.jsx";
import CodePlayground from "../components/ui/CodePlayground.jsx";
import EvolutionProjects from "../components/ui/EvolutionProjects.jsx";

export default function Programming() {
  const catalog = useProjectCatalog();
  const work = sortProjects(catalog.filter((project) => project.area === "code"));

  return (
    <>
      <section className="section code-page-intro">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">Programação / Laboratório</span>
            <div>
              <h1 className="section-title">Ideias que ganham forma por meio do código.</h1>
              <p className="section-copy">
                Projetos autorais, ferramentas em desenvolvimento e estudos técnicos.
                Explore os experimentos interativos, acompanhe os projetos em evolução
                e consulte o código-fonte diretamente nos repositórios.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <section className="code-intro" aria-labelledby="code-intro-title">
            <div className="code-intro__copy">
              <span className="eyebrow">COMO EXPLORAR</span>
              <h2 id="code-intro-title">Experimente primeiro. Entenda como foi construído depois.</h2>
              <p>
                Cada demonstração começa pronta para uso. Você pode interagir com a interface,
                abrir o editor, alterar HTML, CSS ou JavaScript e executar sua própria versão
                em um quadro isolado do restante do portfólio.
              </p>
            </div>
            <ol className="code-intro__steps">
              <li><span>01</span><div><strong>Observe</strong><small>Entenda o comportamento da demonstração.</small></div></li>
              <li><span>02</span><div><strong>Modifique</strong><small>Altere textos, estilos ou interações.</small></div></li>
              <li><span>03</span><div><strong>Execute</strong><small>Compare sua versão com o resultado anterior.</small></div></li>
            </ol>
          </section>

          <CodePlayground />

          <EvolutionProjects projects={work} />

          <div className="section-head code-catalog-head">
            <span className="eyebrow">CATÁLOGO COMPLETO</span>
            <div>
              <h2 className="section-title">Projetos, ferramentas e estudos.</h2>
              <p className="section-copy">
                Consulte os trabalhos por etapa de desenvolvimento. Os detalhes de cada
                projeto distinguem funcionalidades implementadas, experimentos e itens
                que ainda fazem parte do planejamento.
              </p>
            </div>
          </div>
          <ProjectGrid projects={work} />
        </div>
      </section>
    </>
  );
}
