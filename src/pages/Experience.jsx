import { Link } from "react-router-dom";
import EngineeringPlatformTimeline from "../components/sections/EngineeringPlatformTimeline.jsx";

export default function Experience() {
  return (
    <>
      <section className="section journey-hero">
        <div className="container">
          <p className="eyebrow">Trajetória profissional</p>
          <h1 className="section-title">Experiência<br />em construção.</h1>
          <p className="section-copy">Minha trajetória profissional e os aprendizados no encontro entre tecnologia, processos e desenvolvimento.</p>
        </div>
      </section>
      <section className="section journey-section">
        <div className="container">
          <article className="experience-entry">
            <div className="experience-entry__date">
              <span className="eyebrow">Desde 16 nov. 2026</span>
              <span className="experience-entry__line" />
              <span className="journey-status">Em andamento</span>
            </div>
            <div className="experience-entry__content">
              <p className="eyebrow">Experiência profissional · 01</p>
              <h2>EGT Engenharia</h2>
              <p className="section-copy">Aprendiz de Desenvolvimento de Sistemas · Início em 16/11/2026.</p>
              <p className="section-copy">Atuação em atividades de desenvolvimento de sistemas. O escopo das tarefas, as ferramentas utilizadas e as entregas específicas estão em consolidação e serão detalhados somente quando puderem ser confirmados e divulgados.</p>
              <div className="journey-note"><strong>Escopo e transparência</strong><p>As informações profissionais serão atualizadas conforme as atividades e entregas forem confirmadas e puderem ser divulgadas. Não são publicados documentos, dados ou informações internas da empresa.</p></div>
              <Link className="experience-entry__link" to="/curriculo">Ver currículo completo <span aria-hidden="true">↗</span></Link>
            </div>
          </article>
          <p className="journey-footnote">A experiência será atualizada com responsabilidades reais, aprendizados e resultados verificáveis.</p>
        </div>
      </section>
      <EngineeringPlatformTimeline />
    </>
  );
}
