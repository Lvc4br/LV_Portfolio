import { Link } from "react-router-dom";

const orgUrl = "https://github.com/Lab-Tecnico-Etec";
const hubUrl = "https://github.com/Lab-Tecnico-Etec/lab-central";
const tccDocsUrl = "https://github.com/Lab-Tecnico-Etec/lab-central/tree/main/projetos/tcc-etec";
const nsaPrototypeUrl = "https://github.com/Lvc4br/NSA-teste";
const portalBlueprintUrl = "https://github.com/Lab-Tecnico-Etec/lab-central/tree/main/projetos/portal-cps";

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

      <section className="section journey-section journey-section--tcc" aria-labelledby="journey-tcc-title">
        <div className="container">
          <article className="journey-tcc-feature">
            <div className="journey-tcc-feature__top">
              <span className="eyebrow">Projeto central da trajetória acadêmica · proposta da equipe</span>
              <span className="journey-tcc-feature__status">Planejamento · aprovação pendente</span>
            </div>
            <div className="journey-tcc-feature__intro">
              <p className="journey-tcc-feature__index">TCC / PROPOSTA</p>
              <h2 id="journey-tcc-title">Um ecossistema digital para conectar gestão escolar, projetos e oportunidades.</h2>
              <p>Proposta de Trabalho de Conclusão de Curso: <strong>Ecossistema Digital de Gestão, Inovação e Conexão Educacional — NSA 2.0 + Portal CPS.</strong> A ideia é desenvolver dois produtos com responsabilidades distintas, conectados por contratos explícitos e sem misturar dados privados com conteúdo público.</p>
            </div>
            <div className="journey-tcc-products">
              <section className="journey-tcc-product" aria-labelledby="journey-tcc-nsa">
                <span>01 / AMBIENTE AUTENTICADO</span>
                <h3 id="journey-tcc-nsa">NSA 2.0</h3>
                <p>Conceito de plataforma para gestão e acompanhamento acadêmico, pedagógico e administrativo, com perfis e permissões definidos.</p>
                <a href={nsaPrototypeUrl} target="_blank" rel="noreferrer">Ver protótipo existente ↗</a>
              </section>
              <section className="journey-tcc-product" aria-labelledby="journey-tcc-portal">
                <span>02 / PORTAL PÚBLICO</span>
                <h3 id="journey-tcc-portal">Portal CPS</h3>
                <p>Conceito de portal para descoberta de cursos e unidades, divulgação de projetos, portfólios, eventos e oportunidades.</p>
                <a href={portalBlueprintUrl} target="_blank" rel="noreferrer">Ver blueprint e documentação ↗</a>
              </section>
            </div>
            <div className="journey-tcc-feature__footer">
              <p><strong>Estado real:</strong> tema escolhido pela equipe como proposta e documentação de planejamento existente. Aprovação da ETEC/orientador, escopo final, cronograma e entregas ainda precisam ser confirmados. Protótipos e documentos não equivalem a um produto institucional concluído.</p>
              <div className="journey-tcc-feature__actions">
                <Link className="button button--solid" to="/academic/tcc">Acompanhar o TCC ↗</Link>
                <a className="button" href={tccDocsUrl} target="_blank" rel="noreferrer">Documentação compartilhada ↗</a>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="section journey-section" aria-label="Outros marcos da formação">
        <div className="container journey-grid">
          <article className="journey-card">
            <span className="eyebrow">01 / Projeto acadêmico coletivo</span>
            <p className="journey-status">Em desenvolvimento</p>
            <h2>Estufa Inteligente</h2>
            <p>Projeto acadêmico coletivo com Arduino e sensores para monitoramento e automação de uma estufa. A documentação e as funcionalidades são atualizadas conforme a equipe desenvolve e testa o sistema.</p>
            <div className="tag-row"><span>Arduino</span><span>Sensores</span><span>Automação</span></div>
            <a className="button" href={`${hubUrl}/tree/main/projetos/estufa-inteligente`} target="_blank" rel="noreferrer">Ver documentação ↗</a>
          </article>
          <article className="journey-card">
            <span className="eyebrow">02 / Experiência profissional</span>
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
