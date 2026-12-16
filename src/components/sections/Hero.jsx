import { Link } from "react-router-dom";
import { projects } from "../../data/projects.js";
import tracker from "../../lib/analytics.js";

const featured = projects.find((project) => project.id === "planetary-scene" && project.image)
  || projects.find((project) => project.image);

export default function Hero() {
  return (
    <section id="home" className="hero atelier-hero" aria-labelledby="hero-title">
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
            <span>3D &amp; visual creation</span>
            <span>Technical Art</span>
            <span>Software development</span>
          </div>
        </div>
        <div className="atelier-hero__visual">
          <div className="atelier-hero__image-wrap">
            {featured?.image && <img src={featured.image} alt={featured.title || "Selected visual study"} fetchPriority="high" />}
            <span className="atelier-hero__image-index">SELECTED STUDY / 01</span>
          </div>
          <div className="atelier-hero__caption">
            <div><span className="eyebrow">VISUAL INDEX</span><strong>{featured?.title || "Independent visual study"}</strong></div>
            <span className="mono">SAO PAULO · BRAZIL</span>
          </div>
        </div>
        <a className="atelier-hero__scroll" href="#featured-work">↓ <span>Scroll to explore</span></a>
      </div>
    </section>
  );
}
