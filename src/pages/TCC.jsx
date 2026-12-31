import { Link } from "react-router-dom";

const hubUrl = "https://github.com/Lab-Tecnico-Etec/lab-central";

export default function TCC() {
  return (
    <section className="section journey-hero">
      <div className="container tcc-page">
        <Link className="journey-back" to="/academic">← Voltar aos projetos acadêmicos</Link>
        <p className="eyebrow">ETEC / Desenvolvimento de Sistemas</p>
        <p className="journey-status">Tema proposto · Aprovação acadêmica pendente</p>
        <h1 className="section-title">Um ecossistema<br />em <em>construção.</em></h1>
        <p className="section-copy">A equipe propôs um TCC organizado em dois projetos independentes: o Portal Etec Web, cujo repositório já existe e está em desenvolvimento na organização Lab Técnico ETEC, e o NSA — Em breve. A concepção do NSA está prevista para uma etapa futura; não há implementação funcional a apresentar. A integração entre os projetos ainda não existe. A aprovação formal da ETEC, a orientação, o calendário e o escopo final ainda dependem de validação.</p>
        <div className="tcc-facts">
          <div><span>Instituição</span><strong>ETEC de Itaquera</strong></div>
          <div><span>Curso</span><strong>Técnico em Desenvolvimento de Sistemas</strong></div>
          <div><span>Equipe</span><strong>Lab Técnico ETEC</strong></div>
          <div><span>Etapa atual</span><strong>Planejamento da proposta</strong></div>
        </div>
        <div className="journey-note"><strong>Transparência</strong><p>O tema foi escolhido pela equipe como proposta, mas ainda não equivale à aprovação formal da ETEC. A entrega acadêmica deverá priorizar um recorte funcional, viável e demonstrável; a visão completa do ecossistema permanece como plano de longo prazo.</p></div>
        <a className="button button--solid" href={`${hubUrl}/tree/main/projetos/tcc-etec`} target="_blank" rel="noreferrer">Consultar proposta e documentação ↗</a>
      </div>
    </section>
  );
}
