import { Link } from "react-router-dom";

const hubUrl = "https://github.com/Lab-Tecnico-Etec/lab-central";

export default function TCC() {
  return (
    <section className="section journey-hero">
      <div className="container tcc-page">
        <Link className="journey-back" to="/academic">← Voltar aos projetos acadêmicos</Link>
        <p className="eyebrow">ETEC / Desenvolvimento de Sistemas</p>
        <p className="journey-status">Planejamento · aprovação pendente</p>
        <h1 className="section-title">Uma proposta em construção<br />para conectar educação.</h1>
        <p className="section-copy">A equipe definiu como proposta de TCC o Ecossistema Digital de Gestão, Inovação e Conexão Educacional — NSA 2.0 + Portal CPS. A proposta ainda depende de validação formal da ETEC e do orientador; o desenvolvimento acadêmico do TCC não é apresentado como iniciado.</p>
        <div className="tcc-facts">
          <div><span>Instituição</span><strong>ETEC de Itaquera</strong></div>
          <div><span>Curso</span><strong>Técnico em Desenvolvimento de Sistemas</strong></div>
          <div><span>Equipe</span><strong>Lab Técnico ETEC</strong></div>
          <div><span>Etapa atual</span><strong>Proposta e documentação preparatória</strong></div>
        </div>
        <div className="journey-note"><strong>Transparência e escopo</strong><p>A proposta prevê dois produtos complementares: NSA 2.0, para gestão e acompanhamento escolar em ambiente autenticado, e Portal CPS, para divulgação pública de projetos, portfólios, cursos, unidades, eventos e oportunidades. A escolha da proposta pela equipe e a existência de protótipos/documentos não equivalem à aprovação institucional nem ao início ou conclusão do TCC.</p></div>
        <div className="tcc-facts">
          <div><span>Produto 01</span><strong>NSA 2.0 · gestão escolar</strong></div>
          <div><span>Produto 02</span><strong>Portal CPS · vitrine pública</strong></div>
        </div>
        <a className="button button--solid" href={`${hubUrl}/tree/main/projetos/tcc-etec`} target="_blank" rel="noreferrer">Consultar documentação compartilhada ↗</a>
      </div>
    </section>
  );
}
