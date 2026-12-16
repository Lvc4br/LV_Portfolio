import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { projects } from "../../data/projects.js";

const featuredProjects = ["planetary-scene", "atem-mini-pro", "laser-study", "handheld-console"]
  .map((id) => projects.find((project) => project.id === id))
  .filter((project) => project?.image);

export default function Hero() {
  const [active, setActive] = useState(0);
  const project = featuredProjects[active] || featuredProjects[0];

  useEffect(() => {
    if (featuredProjects.length < 2) return undefined;
    const preference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (preference?.matches) return undefined;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % featuredProjects.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section id="home" className="hero atelier-hero" aria-labelledby="hero-title">
      <div className="container atelier-hero__layout">
        <div className="atelier-hero__copy">
          <p className="eyebrow">LV DIGITAL WORKS <span aria-hidden="true">/</span> LUCA TONIOLO</p>
          <h1 id="hero-title">I build digital experiences through <em>art &amp; engineering.</em></h1>
          <p className="hero__lead" lang="pt-BR">
            Conecto computação gráfica, criação visual e desenvolvimento de software para transformar ideias em experiências digitais.
          </p>
          <div className="atelier-hero__actions">
            <Link className="button button--solid" to="/work">Explorar projetos <span aria-hidden="true">↗</span></Link>
            <Link className="button" to="/academic">Conhecer minha jornada <span aria-hidden="true">→</span></Link>
          </div>
          <div className="atelier-hero__disciplines" aria-label="Áreas de atuação">
            <span>3D &amp; criação visual</span>
            <span>Technical Art</span>
            <span>Desenvolvimento de software</span>
          </div>
        </div>
        {project && (
          <div className="atelier-hero__visual">
            <div
              className="atelier-hero__image-wrap"
              role="img"
              aria-label={project.imageAlt || project.title}
              style={{ backgroundImage: `url("${project.image}")` }}
            >
              <span className="atelier-hero__image-index">SELECTED STUDY / {String(active + 1).padStart(2, "0")}</span>
            </div>
            <div className="atelier-hero__caption">
              <div><span className="eyebrow">VISUAL INDEX</span><strong>{project.title}</strong></div>
              <div className="atelier-hero__controls" role="group" aria-label="Selecionar imagem em destaque">
                {featuredProjects.map((item, index) => (
                  <button key={item.id} type="button" aria-label={`Mostrar ${item.title}`} aria-pressed={active === index} onClick={() => setActive(index)} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div className="atelier-hero__footnote"><span>INDEPENDENT CREATIVE PRACTICE</span><span>SAO PAULO · BRAZIL</span></div>
      </div>
    </section>
  );
}
