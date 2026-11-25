export default function About() {
  return (
    <section id="about" className="section">
      <div className="container about">
        <div className="section-head">
          <span className="eyebrow">07 / Sobre</span>
          <div>
            <h2 className="section-title">
              Atuo entre criação visual, pensamento de produto digital e desenvolvimento front-end.
            </h2>
            <p className="section-copy">
              Meu processo começa pelo raciocínio visual — forma, hierarquia e clareza — e depois
              segue para o código, transformando essas ideias em experiências úteis e responsivas. Gosto
              de projetos que conectam estética a decisões reais de produto.
            </p>
          </div>
        </div>

        <div className="timeline">
          <div>
            <span>01 / 3D</span>
            <strong>Comunicação visual</strong>
            <p>
              Estudos no Blender, exploração de materiais, apresentação de produtos e pensamento
              visual orientado ao design.
            </p>
          </div>
          <div>
            <span>02 / WEB</span>
            <strong>Interfaces e front-end</strong>
            <p>
              HTML, CSS, JavaScript, layouts responsivos e interfaces desenvolvidas com foco em
              estrutura e clareza.
            </p>
          </div>
          <div>
            <span>03 / NOW</span>
            <strong>Design-to-code</strong>
            <p>
              Combino pensamento 3D com lógica de interfaces para criar trabalhos digitais intencionais,
              coerentes e úteis em contextos reais.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
