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
              My process starts with visual reasoning — form, hierarchy, and clarity — and then
              moves into code to turn that thinking into usable, responsive experiences. I like
              work that connects aesthetics with real product decisions.
            </p>
          </div>
        </div>

        <div className="timeline">
          <div>
            <span>01 / 3D</span>
            <strong>Comunicação visual</strong>
            <p>
              Blender studies, material exploration, product presentation, and design-focused
              visual thinking.
            </p>
          </div>
          <div>
            <span>02 / WEB</span>
            <strong>Interfaces e front-end</strong>
            <p>
              HTML, CSS, JavaScript, responsive layouts, and interfaces built with structure and
              clarity in mind.
            </p>
          </div>
          <div>
            <span>03 / NOW</span>
            <strong>Design-to-code</strong>
            <p>
              I combine 3D thinking with interface logic to create digital work that feels intentional,
              coherent, and useful in real contexts.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
