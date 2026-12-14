import { Link } from "react-router-dom";

const orgUrl = "https://github.com/Lab-Tecnico-Etec";
const hubUrl = "https://github.com/Lab-Tecnico-Etec/lab-central";
const tccDocsUrl = `${hubUrl}/tree/main/projetos/tcc-etec`;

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

      <section className="section journey-section academic-tcc-feature" aria-labelledby="academic-tcc-title">
        <div className="container">
          <div className="academic-tcc-feature__top">
            <span className="eyebrow">01 / Projeto central da jornada · TCC</span>
            <span className="journey-status">Preparação · Ainda não iniciado</span>
          </div>
          <div className="academic-tcc-feature__content">
            <div className="academic-tcc-feature__intro">
              <h2 id="academic-tcc-title">Um ecossistema digital para conectar gestão, inovação e educação.</h2>
              <p>Proposta de Trabalho de Conclusão de Curso estruturada em dois produtos complementares: o NSA 2.0, voltado à gestão e ao acompanhamento escolar, e o Portal CPS, dedicado à apresentação de projetos, portfólios, unidades, cursos e oportunidades.</p>
              <div className="tag-row"><span>NSA 2.0</span><span>Portal CPS</span><span>Gestão educacional</span><span>Inovação</span></div>
              <div className="academic-tcc-feature__actions">
                <Link className="button button--solid" to="/academic/tcc">Acompanhar o TCC ↗</Link>
                <a className="button" href={tccDocsUrl} target="_blank" rel="noreferrer">Ver documentação ↗</a>
              </div>
            </div>
            <div className="academic-tcc-feature__products" aria-label="Produtos previstos na proposta">
              <article>
                <span>PRODUTO 01 / AMBIENTE AUTENTICADO</span>
                <h3>NSA 2.0</h3>
                <p>Gestão e acompanhamento da vida escolar em um ambiente destinado aos usuários da instituição.</p>
              </article>
              <article>
                <span>PRODUTO 02 / PORTAL PÚBLICO</span>
                <h3>Portal CPS</h3>
                <p>Vitrine institucional para descobrir projetos, portfólios, cursos, unidades, eventos e oportunidades.</p>
              </article>
            </div>
          </div>
          <p className="academic-tcc-feature__note">Escopo e aprovação acadêmica ainda dependem de validação formal da ETEC, do orientador e do grupo. Os produtos e protótipos existentes não significam que o TCC esteja iniciado ou concluído.</p>
        </div>
      </section>

      <section className="section journey-section journey-section--compact">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">02 / Outros marcos</span>
            <div>
              <h2 className="section-title">Experiências que sustentam a jornada.</h2>
              <p className="section-copy">Projetos acadêmicos e vivências profissionais que complementam a construção do repertório técnico.</p>
            </div>
          </div>
          <div className="journey-grid">
            <article className="journey-card">
              <span className="eyebrow">Projeto acadêmico coletivo</span>
              <p className="journey-status">Em desenvolvimento</p>
              <h2>Estufa Inteligente</h2>
              <p>Projeto em equipe com Arduino e sensores para monitoramento e automação de uma estufa. A documentação e as funcionalidades são atualizadas conforme o desenvolvimento e os testes realizados pelo grupo.</p>
              <div className="tag-row"><span>Arduino</span><span>Sensores</span><span>Automação</span></div>
              <a className="button" href={`${hubUrl}/tree/main/projetos/estufa-inteligente`} target="_blank" rel="noreferrer">Ver documentação ↗</a>
            </article>
            <article className="journey-card journey-card--muted">
              <span className="eyebrow">Trajetória profissional</span>
              <p className="journey-status">Em andamento</p>
              <h2>Experiência na EGT</h2>
              <p>Registro da experiência como Jovem Aprendiz em Desenvolvimento de Sistemas, atualizado conforme atividades e aprendizados confirmados.</p>
              <Link className="button" to="/experience">Ver experiência ↗</Link>
            </article>
          </div>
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
