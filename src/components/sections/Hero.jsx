import { useState } from "react";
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
  const image = activeProject?.image;

  return (
    <section id="home" className="hero atelier-hero atelier-hero--carousel" aria-labelledby="hero-title">
      <div className="container atelier-hero__layout">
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
        <div className="atelier-hero__visual atelier-hero__visual--carousel" aria-label="Selected visual studies">
          <div className="atelier-hero__image-wrap" key={activeSlide.id}>
            {image ? <img src={image} alt={activeProject.imageAlt || activeSlide.label} fetchPriority="high" /> : <div className="atelier-hero__image-placeholder"><span>{activeSlide.label}</span></div>}
            <span className="atelier-hero__image-index">SELECTED STUDY / {activeSlide.index}</span>
          </div>
          <div className="atelier-hero__caption">
            <div><span className="eyebrow">VISUAL INDEX</span><strong>{activeSlide.label}</strong><span className="mono">{activeSlide.discipline}</span></div>
            <span className="mono">SAO PAULO · BRAZIL</span>
          </div>
          <div className="atelier-hero__carousel-controls" role="group" aria-label="Choose a featured visual study">
            {slides.map((slide, index) => (
              <button key={slide.id} type="button" className="atelier-hero__carousel-button" aria-pressed={activeIndex === index} onClick={() => setActiveIndex(index)}>
                <span className="mono">{slide.index}</span><span>{slide.label}</span>
              </button>
            ))}
          </div>
        </div>
        <a className="atelier-hero__scroll" href="#featured-work">↓ <span>Scroll to explore</span></a>
      </div>
    </section>
  );
}
