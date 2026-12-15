export default function About() {
  return (
    <section id="about" className="section">
      <div className="container about">
        <div className="section-head">
          <span className="eyebrow">07 / Sobre</span>
          <div>
            <h2 className="section-title">
              Atuo entre desenvolvimento de sistemas, tecnologia criativa e produção 3D.
            </h2>
            <p className="section-copy">
              Desenvolvo ferramentas, automações e interfaces, além de projetos 3D com foco em forma, materiais e apresentação. Também exploro IA como apoio à análise, prototipação e organização de fluxos de trabalho, sempre buscando transformar ideias em soluções verificáveis.
            </p>
          </div>
        </div>

        <div className="about-grid">
          <article className="about-card about-card--feature">
            <span className="about-card__index">01 / 3D</span>
            <div>
              <h3>Computação gráfica e estudos de Technical Art</h3>
              <p>Experimentos em materiais, iluminação, malhas e geometria procedural, com inspeção e apresentação interativa de modelos em Three.js. Os estudos publicados mostram o escopo real de cada técnica e suas limitações.</p>
            </div>
            <span className="about-card__tag">COMPUTAÇÃO GRÁFICA</span>
          </article>

          <article className="about-card about-card--software">
            <span className="about-card__index">02 / SOFTWARE</span>
            <div>
              <h3>Desenvolvimento de sistemas</h3>
              <p>Python, APIs, bancos de dados, aplicações web e automações documentadas com testes e integração contínua.</p>
            </div>
            <span className="about-card__tag">ENGENHARIA DE SOFTWARE</span>
          </article>

          <article className="about-card about-card--ai">
            <span className="about-card__index">03 / IA</span>
            <div>
              <h3>Automação e inteligência artificial</h3>
              <p>Exploro IA para apoiar desenvolvimento, análise e fluxos de trabalho, mantendo revisão humana e validação técnica.</p>
            </div>
            <span className="about-card__tag">TECNOLOGIA APLICADA</span>
          </article>
        </div>
      </div>
    </section>
  );
}
