import { Link } from "react-router-dom";

const hubUrl = "https://github.com/Lab-Tecnico-Etec/lab-central";

export default function TCC() {
  return (
    <section className="section journey-hero">
      <div className="container tcc-page">
        <Link className="journey-back" to="/academic">← Voltar à jornada</Link>
        <p className="eyebrow">ETEC / Desenvolvimento de Sistemas · Lab Técnico ETEC</p>
        <p className="journey-status">Proposta da equipe em preparação · aprovação formal pendente</p>
        <h1 className="section-title">Um novo NSA.<br />Um CPS Web.</h1>
        <p className="section-copy">A proposta de trabalho é desenvolver um novo sistema NSA e um Portal CPS Web, como produtos complementares: uma solução voltada à rotina de gestão e acompanhamento escolar e outra à apresentação pública de unidades, projetos, portfólios, eventos e oportunidades.</p>
        <div className="tcc-facts">
          <div><span>Instituição</span><strong>ETEC de Itaquera</strong></div>
          <div><span>Curso</span><strong>Técnico em Desenvolvimento de Sistemas</strong></div>
          <div><span>Organização participante</span><strong>Lab Técnico ETEC</strong></div>
          <div><span>Etapa atual</span><strong>Proposta e protótipos separados</strong></div>
        </div>
        <div className="journey-note"><strong>Nome e escopo</strong><p>“Novo NSA + CPS Web” é apenas uma descrição do que a equipe pretende construir, não um nome oficial definido. O título final, o escopo, a orientação e o cronograma ainda dependem das definições e da aprovação da ETEC. Os protótipos atuais não possuem integração institucional nem devem ser tratados como sistemas oficiais do Centro Paula Souza.</p></div>
        <a className="button button--solid" href={`${hubUrl}/tree/main/projetos/tcc-etec`} target="_blank" rel="noreferrer">Consultar documentação compartilhada ↗</a>
        <div className="journey-tcc__actions">
          <a className="button" href="https://github.com/Lab-Tecnico-Etec/Portal-CPS-Web" target="_blank" rel="noreferrer">Portal CPS Web ↗</a>
          <a className="button" href="https://github.com/Lvc4br/NSA-teste" target="_blank" rel="noreferrer">Protótipo NSA ↗</a>
        </div>
      </div>
    </section>
  );
}
