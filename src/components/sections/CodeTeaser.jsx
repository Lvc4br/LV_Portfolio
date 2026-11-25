import { useMemo, useState } from "react";
import { useTypewriter } from "../../data/useTypewriter";
import tracker from "../../lib/analytics.js";

const CODE_SNIPPETS = [
 {language:"JavaScript",file:"projects.js",code:`const visibleProjects = projects.filter(
  (project) => project.area === "3d"
);`},
 {language:"Python",file:"automation.py",code:`def summarize_records(records):
    total = len(records)
    return {"total": total, "items": records}`},
 {language:"HTML",file:"index.html",code:`<main>
  <h1>Projetos em destaque</h1>
  <p>Design, 3D e desenvolvimento.</p>
</main>`},
 {language:"Java",file:"Main.java",code:`public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, portfolio!");
    }
}`}
];

export default function Code() {
    const [activeSnippet,setActiveSnippet] = useState(0);
    const activeCode = useMemo(() => [CODE_SNIPPETS[activeSnippet].code], [activeSnippet]);
    const displayed = useTypewriter(activeCode, {
        typeSpeed: 25,
        deleteSpeed: 15,
        pauseAfterType: 2000,
        pauseAfterDelete: 400,
    });

    return <section id="code" className="section">
        <style>{`
            .code-cursor {
            display: inline-block;
            width: .5ch;
            height: 1em;
            background: var(--accent1);
            margin-left: 3px;
            vertical-align: -2px;
            animation: blink 1s step-end infinite;
        }

        @keyframes blink {
            0%, 100% {
                opacity: 1;
            }

            50% {
                opacity: 0;
            }
        }
        `}</style>
        <div className="container">
            <div className="section-head">
                <span className="eyebrow">04 / Código</span>
                <div>
                    <h2 className="section-title">É por meio do código que torno o trabalho criativo reproduzível, interativo e útil.</h2>
                    <p className="section-copy">Desenvolvo interfaces web e conecto meus projetos de 3D e programação por meio de aplicações práticas. Escolha uma linguagem para ver um exemplo ilustrativo.</p>
                </div>
            </div>
            <div className="code__layout">
                <div className="code-window">
                    <div className="code-window__top">
                        <span>{CODE_SNIPPETS[activeSnippet].file}</span>
                        <span>{CODE_SNIPPETS[activeSnippet].language}</span>
                    </div>
                    <pre aria-label={`Exemplo ilustrativo em ${CODE_SNIPPETS[activeSnippet].language}`} aria-live="off"><code>{displayed}<span className="code-cursor" aria-hidden="true"></span></code></pre>
                    <div className="code-window__languages" role="group" aria-label="Escolher linguagem">
                        {CODE_SNIPPETS.map((snippet, index) => (
                            <button
                                type="button"
                                key={snippet.language}
                                aria-pressed={activeSnippet === index}
                                className={activeSnippet === index ? "is-active" : ""}
                                onClick={() => setActiveSnippet(index)}
                            >
                                {snippet.language}
                            </button>
                        ))}
                    </div>
                </div>
                <div className="code__facts">
                    <div>
                        <span>01</span>
                        <strong>Python</strong>
                        <p>Automação, ferramentas e fluxos de trabalho no Blender.</p>
                    </div>
                    <div>
                        <span>02</span>
                        <strong>JavaScript / React</strong>
                        <p>Interfaces, componentes e experiências web interativas.</p>
                    </div>
                    <div>
                        <span>03</span>
                        <strong>HTML / CSS / JavaScript</strong>
                        <p>Interfaces web responsivas, incluindo um site para uma sorveteria.</p>
                    </div>
                    <a className="button" href="https://github.com/Lvc4br" onClick={() => tracker.track("github_click")} target="_blank" rel="noreferrer">Ver GitHub ↗</a>
                </div>
            </div>
        </div>
    </section>
}
