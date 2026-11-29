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

        <div className="timeline">
          <div>
            <span>01 / 3D</span>
            <strong>Modelagem e Technical Art</strong>
            <p>
              Estudos no Blender, materiais, iluminação, otimização de assets e apresentação interativa de modelos.
            </p>
          </div>
          <div>
            <span>02 / SOFTWARE</span>
            <strong>Desenvolvimento de sistemas</strong>
            <p>
              Python, APIs, bancos de dados, aplicações web e automações documentadas com testes e integração contínua.
            </p>
          </div>
          <div>
            <span>03 / IA</span>
            <strong>Automação e inteligência artificial</strong>
            <p>
              Exploro IA para apoiar desenvolvimento, análise e fluxos de trabalho, mantendo revisão humana e validação técnica.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
