import { Link } from "react-router-dom";

const hubUrl = "https://github.com/Lab-Tecnico-Etec/lab-central";

export default function TCC() {
  return (
    <section className="section journey-hero">
      <div className="container tcc-page">
        <Link className="journey-back" to="/academic">← Voltar aos projetos acadêmicos</Link>
        <p className="eyebrow">ETEC / Desenvolvimento de Sistemas</p>
        <p className="journey-status">Preparação · Ainda não iniciado</p>
        <h1 className="section-title">O próximo capítulo<br />está em preparação.</h1>
        <p className="section-copy">O Trabalho de Conclusão de Curso ainda não começou. Tema, título, escopo, orientação e cronograma dependem das definições oficiais da ETEC e do grupo.</p>
        <div className="tcc-facts">
          <div><span>Instituição</span><strong>ETEC de Itaquera</strong></div>
          <div><span>Curso</span><strong>Técnico em Desenvolvimento de Sistemas</strong></div>
          <div><span>Equipe</span><strong>Lab Técnico ETEC</strong></div>
          <div><span>Etapa atual</span><strong>Organização preparatória</strong></div>
        </div>
        <div className="journey-note"><strong>Transparência</strong><p>Esta página não apresenta um tema fictício nem afirma que o TCC foi iniciado ou aprovado. O conteúdo será atualizado quando houver decisões e materiais autorizados para divulgação.</p></div>
        <a className="button button--solid" href={`${hubUrl}/tree/main/projetos/tcc-etec`} target="_blank" rel="noreferrer">Consultar documentação compartilhada ↗</a>
      </div>
    </section>
  );
}
