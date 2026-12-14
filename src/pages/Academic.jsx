import { Link } from "react-router-dom";

const orgUrl = "https://github.com/Lab-Tecnico-Etec";
const hubUrl = "https://github.com/Lab-Tecnico-Etec/lab-central";

const featuredProjects = [
  {
    number: "01",
    category: "Engenharia · CAD / BIM",
    title: "Engineering Platform",
    description: "Plataforma independente de engenharia em C++20, com núcleo de domínio, CAD 2D e pesquisa em CAD 3D/BIM. O desenvolvimento é incremental e os módulos ainda passam por validação.",
    status: "Em desenvolvimento",
    stack: "C++20 · Qt · CAD",
    href: "https://github.com/Lvc4br/engineering-platform",
  },
  {
    number: "02",
    category: "Software · Finanças",
    title: "SFI — Sistema Financeiro Inteligente",
    description: "Plataforma web e API para educação e gestão financeira, com contas, movimentações, orçamentos, transferências, recorrências e importação de dados com revisão humana.",
    status: "Em desenvolvimento",
    stack: "Python · FastAPI · React",
    href: "https://github.com/Lvc4br/SFI",
  },
  {
    number: "03",
    category: "Software · Analytics",
    title: "Nexo Analytics",
    description: "Solução de telemetria para aplicações web, reunindo dashboard, API e SDK para coleta e análise de eventos.",
    status: "Em evolução",
    stack: "React · Python · FastAPI",
    href: "https://github.com/Lvc4br/nexo-analytics",
  },
];

export default function Academic() {
  return (
    <>
      <section className="section journey-hero">
        <div className="container">
          <p className="eyebrow">Jornada / Formação e projetos</p>
          <h1 className="section-title">Aprender fazendo.<br />Evoluir construindo.</h1>
          <p className="section-copy">Uma seleção dos projetos que representam minha evolução em desenvolvimento de software, engenharia e tecnologia — além do trabalho coletivo que estamos preparando na ETEC.</p>
        </div>
      </section>

      <section className="section journey-section journey-featured">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">01 / Projetos em destaque</span>
            <div><h2 className="section-title">Três frentes.<br />Uma jornada em construção.</h2><p className="section-copy">Projetos autorais selecionados pela amplitude técnica, pelo desafio de engenharia e pelo aprendizado que representam. Os estados indicam o estágio real de cada iniciativa.</p></div>
          </div>
          <div className="journey-project-grid">
            {featuredProjects.map((project) => (
              <article className="journey-project" key={project.number}>
                <div className="journey-project__top"><span>{project.number} / SELECTED WORK</span><span className="journey-project__status">{project.status}</span></div>
                <div><p className="eyebrow">{project.category}</p><h3>{project.title}</h3><p className="journey-project__description">{project.description}</p></div>
                <div className="journey-project__bottom"><span>{project.stack}</span><a href={project.href} target="_blank" rel="noreferrer">Explorar projeto ↗</a></div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section journey-section journey-tcc">
        <div className="container">
          <article className="journey-tcc__card">
            <div className="journey-tcc__eyebrow"><span>02 / Projeto coletivo em destaque</span><span>Lab Técnico ETEC · TCC</span></div>
            <p className="journey-status">Proposta em preparação · protótipos separados em desenvolvimento</p>
            <h2>Novo NSA<br /><span>+ CPS Web</span></h2>
            <p className="journey-tcc__lead">O trabalho que estamos propondo é desenvolver um novo NSA e um Portal CPS Web: duas soluções complementares, pensadas para necessidades diferentes dentro do ecossistema educacional.</p>
            <div className="journey-tcc__products">
              <div><span>01 / NSA</span><h3>Novo sistema NSA</h3><p>Uma nova experiência para gestão e acompanhamento da rotina escolar.</p></div>
              <div><span>02 / CPS WEB</span><h3>Portal público CPS</h3><p>Um espaço para apresentar unidades, projetos, portfólios, eventos e oportunidades.</p></div>
            </div>
            <p className="journey-tcc__note">“Novo NSA + CPS Web” é uma descrição de trabalho, não o nome oficial do produto. O título final, o escopo e a aprovação acadêmica ainda serão definidos com a ETEC. A iniciativa é desenvolvida coletivamente pela organização Lab Técnico ETEC e não representa um sistema oficial ou integração autorizada do Centro Paula Souza.</p>
            <div className="journey-tcc__actions">
              <a className="button button--solid" href="https://github.com/Lab-Tecnico-Etec/Portal-CPS-Web" target="_blank" rel="noreferrer">Portal CPS Web ↗</a>
              <a className="button" href="https://github.com/Lvc4br/NSA-teste" target="_blank" rel="noreferrer">Protótipo NSA ↗</a>
              <a className="journey-text-link" href={`${hubUrl}/tree/main/projetos/tcc-etec`} target="_blank" rel="noreferrer">Documentação da proposta ↗</a>
            </div>
          </article>
        </div>
      </section>

      <section className="section journey-section journey-story">
        <div className="container journey-story__layout">
          <div><p className="eyebrow">03 / Sobre minha trajetória</p><h2 className="section-title">Minha história,<br />em breve.</h2></div>
          <div className="journey-story__content">
            <p>Quero contar aqui, de forma breve e pessoal, como comecei, o que venho aprendendo e onde quero chegar. Este espaço será atualizado com o texto da minha história, escrito a partir do meu próprio relato.</p>
            <Link className="button button--solid" to="/curriculo">Acessar meu currículo ↗</Link>
          </div>
        </div>
      </section>

      <section className="section journey-section journey-section--compact">
        <div className="container">
          <div className="section-head"><span className="eyebrow">04 / Trabalho coletivo</span><div><h2 className="section-title">Lab Técnico ETEC.</h2><p className="section-copy">Organização da qual participo, dedicada a desenvolver projetos colaborativos, compartilhar conhecimento e construir soluções.</p></div></div>
          <div className="journey-links">
            <a href={orgUrl} target="_blank" rel="noreferrer">Organização no GitHub <span>↗</span></a>
            <a href={hubUrl} target="_blank" rel="noreferrer">Repositório central <span>↗</span></a>
            <a href={`${hubUrl}/blob/main/equipe/README.md`} target="_blank" rel="noreferrer">Equipe e contribuições <span>↗</span></a>
          </div>
        </div>
      </section>
    </>
  );
}
