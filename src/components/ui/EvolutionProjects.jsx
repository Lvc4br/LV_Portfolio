import { Link } from "react-router-dom";

const featured = [
  {
    id: "engineering-platform",
    source: "apps/desktop/main.cpp",
    sourceUrl: "https://github.com/Lvc4br/engineering-platform/blob/main/apps/desktop/main.cpp",
    excerpt: `ep::cad2d::CadDocument2 make_demo_document() {
    using namespace ep::cad2d;
    CadDocument2 document;
    document.id = "desktop-viewport-demo";
    document.revision = 1;
    document.layers = {
        {"architecture", "Architecture", true, false, 0.35},
        {"structure", "Structure", true, false, 0.50},
        {"hidden", "Hidden reference", false, false, 0.25}
    };
    document.entities = {`,
    focus: "CAD 2D · C++20 · Qt",
    note: "M3 aceito · M4 em desenvolvimento",
  },
  {
    id: "sfi",
    source: "apps/web/src/finance-utils.js",
    sourceUrl: "https://github.com/Lvc4br/SFI/blob/main/apps/web/src/finance-utils.js",
    excerpt: `export function formatMoney(value, currency = "BRL") {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency,
  }).format(amount);
}`,
    focus: "React · TypeScript · FastAPI",
    note: "Núcleo financeiro em evolução",
  },
  {
    id: "nexo-analytics",
    source: "packages/tracker-sdk/src/index.js",
    sourceUrl: "https://github.com/Lvc4br/nexo-analytics/blob/main/packages/tracker-sdk/src/index.js",
    excerpt: `const EVENT_NAME_PATTERN = /^[a-zA-Z][a-zA-Z0-9_.:-]{0,79}$/;
const SESSION_STORAGE_KEY = "nexo:session-id";
const RESERVED_EVENT_NAMES = new Set(["page_view", "page_duration"]);`,
    focus: "React · Python · FastAPI · SDK",
    note: "Telemetria própria · Produção não publicada",
  },
  {
    id: "java-lab",
    source: "assets/js/app.js",
    sourceUrl: "https://github.com/Lvc4br/Java-Lab/blob/main/assets/js/app.js",
    excerpt: `import { loadCatalog, filterExercises, fetchSource } from './catalog.js';
import { onRoute } from './router.js';
import { createEditor } from './editor.js';
import { createConsole } from './console.js';
import { run } from './runner.js';

const $ = (id) => document.getElementById(id);

const editor = createEditor($('code'));`,
    focus: "Java · JavaScript · Vite · Judge0",
    note: "Editor e execução via serviço externo",
  },
];

const labels = {
  "engineering-platform": "Engineering Platform",
  sfi: "SFI — Sistema Financeiro Inteligente",
  "nexo-analytics": "Nexo Analytics",
  "java-lab": "Java Lab",
};

export default function EvolutionProjects({ projects }) {
  const byId = new Map(projects.map((project) => [project.id, project]));

  return (
    <section className="evolution" aria-labelledby="evolution-title">
      <div className="evolution__heading">
        <div>
          <span className="eyebrow">PROJETOS EM CONSTRUÇÃO / 02</span>
          <h2 id="evolution-title">Projeto em evolução.</h2>
          <p>
            Projetos autorais que continuam recebendo arquitetura, implementação e validação.
            Os trechos abaixo vêm dos respectivos repositórios e mostram parte do trabalho real —
            não são exemplos fictícios nem promessas de funcionalidades futuras.
          </p>
        </div>
        <span className="evolution__count"><strong>04</strong><small>projetos em destaque</small></span>
      </div>

      <div className="evolution__grid">
        {featured.map((item, index) => {
          const project = byId.get(item.id);
          if (!project) return null;
          return (
            <article className="evolution-card" key={item.id}>
              <div className="evolution-card__topline">
                <span>0{index + 1} / {item.focus}</span>
                <span className="evolution-card__status"><i aria-hidden="true" /> Em andamento</span>
              </div>
              <div className="evolution-card__body">
                <p className="evolution-card__eyebrow">{item.note}</p>
                <h3>{labels[item.id] || project.title}</h3>
                <p className="evolution-card__description">{project.description}</p>
                <div className="evolution-card__tags">
                  {(project.tools || []).slice(0, 5).map((tool) => <span key={tool}>{tool}</span>)}
                </div>
                <div className="evolution-card__code">
                  <div><span>FONTE DO REPOSITÓRIO</span><a href={item.sourceUrl} target="_blank" rel="noreferrer">{item.source} ↗</a></div>
                  <pre><code>{item.excerpt}</code></pre>
                </div>
              </div>
              <div className="evolution-card__links">
                <Link to={`/work/code/${project.id}`}>Ver estudo de caso <span>↗</span></Link>
                {project.repositoryUrl && <a href={project.repositoryUrl} target="_blank" rel="noreferrer">Abrir repositório <span>↗</span></a>}
              </div>
            </article>
          );
        })}
      </div>
      <p className="evolution__footnote">
        Estado e maturidade são apresentados conforme a documentação disponível em cada repositório.
        Um projeto em andamento não deve ser interpretado como produto pronto para produção.
      </p>
    </section>
  );
}
