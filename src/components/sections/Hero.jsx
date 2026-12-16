import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { projects } from "../../data/projects.js";
import tracker from "../../lib/analytics.js";

const slides = [
  { id: "planetary-scene", label: "Planetary Scene", discipline: "3D STUDY / LIGHT · SCALE · COMPOSITION", index: "01" },
  { id: "atem-mini-pro", label: "ATEM Mini Pro", discipline: "PRODUCT VISUALIZATION / FORM · MATERIAL", index: "02" },
  { id: "laser-study", label: "Laser Interaction Study", discipline: "TECHNICAL ART / LIGHT · MOVEMENT", index: "03" },
  { id: "handheld-console", label: "Playdate Console", discipline: "3D PRODUCT STUDY / MODELING · PRESENTATION", index: "04" },
];

export default function Hero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSlide = slides[activeIndex];
  const activeProject = projects.find((project) => project.id === activeSlide.id);

  useEffect(() => {
    if (slides.length < 2) return undefined;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (reducedMotion?.matches) return undefined;
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setActiveIndex((current) => (current + 1) % slides.length);
      }
    }, 6500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section id="home" className="hero atelier-hero atelier-hero--background" aria-labelledby="hero-title">
      <div className="atelier-hero__background" aria-hidden="true">
        {slides.map((slide, index) => {
          const project = projects.find((item) => item.id === slide.id);
          return (
            <figure className={`atelier-hero__background-slide${index === activeIndex ? " is-active" : ""}`} key={slide.id}>
              {project?.image && <img src={project.image} alt="" loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} />}
            </figure>
          );
        })}
      </div>
      <div className="atelier-hero__background-shade" aria-hidden="true" />
      <div className="container atelier-hero__background-content">
        <div className="atelier-hero__copy">
          <p className="eyebrow">Independent creative technologist · Luca Toniolo</p>
          <h1 id="hero-title">I build digital experiences through <em>art &amp; engineering.</em></h1>
          <p className="hero__lead" lang="pt-BR">
            Conecto computação gráfica, criação visual e desenvolvimento de software para transformar ideias em experiências digitais.
          </p>
          <div className="atelier-hero__actions">
            <Link className="button button--solid" to="/work">Explore selected work <span aria-hidden="true">↗</span></Link>
            <Link className="button" to="/about">About the practice <span aria-hidden="true">→</span></Link>
            <a className="hero-linkedin" href="https://www.linkedin.com/in/luca-toniolo/" onClick={() => tracker.track("linkedin_click")} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          </div>
          <div className="atelier-hero__disciplines" aria-label="Areas of practice">
            <span>3D &amp; visual creation</span><span>Technical Art</span><span>Software development</span>
          </div>
        </div>
        <div className="atelier-hero__background-index" aria-live="polite">
          <div className="atelier-hero__background-caption">
            <span className="eyebrow">SELECTED STUDY / {activeSlide.index}</span>
            <strong>{activeSlide.label}</strong>
            <span className="mono">{activeSlide.discipline}</span>
          </div>
          <div className="atelier-hero__background-controls" role="group" aria-label="Choose a featured visual study">
            {slides.map((slide, index) => (
              <button key={slide.id} type="button" aria-label={`Show ${slide.label}`} aria-pressed={activeIndex === index} onClick={() => setActiveIndex(index)}>
                <span>{slide.index}</span>
              </button>
            ))}
          </div>
        </div>
        <a className="atelier-hero__scroll" href="#featured-work">↓ <span>Scroll to explore</span></a>
      </div>
    </section>
  );
}
