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
              <p className="section-copy">Atuação no desenvolvimento de soluções internas em Python, com foco em automação de tarefas e organização e gestão de dados, utilizando recursos de IA como apoio ao trabalho.</p>
              <div className="journey-note"><strong>Escopo e transparência</strong><p>As iniciativas seguem em evolução. Informações sobre processos, dados, ferramentas específicas e resultados serão acrescentadas somente quando puderem ser confirmadas e divulgadas. Não são publicados documentos, dados ou informações internas da empresa.</p></div>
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
