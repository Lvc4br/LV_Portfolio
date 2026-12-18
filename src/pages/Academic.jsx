import { Link } from "react-router-dom";

const orgUrl = "https://github.com/Lab-Tecnico-Etec";
const hubUrl = "https://github.com/Lab-Tecnico-Etec/lab-central";

export default function Academic() {
  return (
    <>
      <section className="section journey-hero">
        <div className="container">
          <p className="eyebrow">Formação / ETEC de Itaquera</p>
          <h1 className="section-title">Aprender fazendo.<br />Evoluir construindo.</h1>
          <p className="section-copy">Projetos técnicos, documentação e experiências desenvolvidas durante o curso Técnico em Desenvolvimento de Sistemas.</p>
        </div>
      </section>
      <section className="section journey-section">
        <div className="container journey-grid">
          <article className="journey-card">
            <span className="eyebrow">01 / Projeto em andamento</span>
            <p className="journey-status">Em desenvolvimento</p>
            <h2>Estufa Inteligente</h2>
            <p>Projeto acadêmico coletivo com Arduino e sensores para monitoramento e automação de uma estufa. A documentação e as funcionalidades são atualizadas conforme a equipe desenvolve e testa o sistema.</p>
            <div className="tag-row"><span>Arduino</span><span>Sensores</span><span>Automação</span></div>
            <a className="button" href={`${hubUrl}/tree/main/projetos/estufa-inteligente`} target="_blank" rel="noreferrer">Ver documentação ↗</a>
          </article>
          <article className="journey-card journey-card--muted">
            <span className="eyebrow">02 / Trabalho de Conclusão de Curso</span>
            <p className="journey-status">Tema proposto · Validação pendente</p>
            <h2>Trabalho de Conclusão de Curso</h2>
            <p>A equipe propôs um TCC com dois projetos independentes: Portal CPS Web, em desenvolvimento, e NSA — Em breve, cuja concepção está prevista para uma etapa futura. A integração entre eles ainda não existe. A aprovação formal da ETEC, a orientação, o calendário e o recorte final ainda dependem de validação.</p>
            <div className="tag-row"><span>ETEC</span><span>Planejamento</span></div>
            <Link className="button button--solid" to="/academic/tcc">Conhecer a proposta de TCC ↗</Link>
          </article>
          <article className="journey-card">
            <span className="eyebrow">03 / Trajetória profissional</span>
            <p className="journey-status">Em andamento</p>
            <h2>Experiência na EGT</h2>
            <p>Registro da experiência como Jovem Aprendiz em Desenvolvimento de Sistemas, atualizado conforme atividades e aprendizados confirmados.</p>
            <Link className="button" to="/experience">Ver experiência ↗</Link>
          </article>
        </div>
      </section>
      <section className="section journey-section journey-section--compact">
        <div className="container">
          <div className="section-head"><span className="eyebrow">Trabalho coletivo</span><div><h2 className="section-title">Lab Técnico ETEC.</h2><p className="section-copy">Organização coletiva para centralizar projetos, documentação e contribuições dos integrantes.</p></div></div>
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
