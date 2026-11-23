import { useEffect } from "react";
import tracker from "../../lib/analytics.js";

const disciplines = [
  { number: "01", title: "3D & visualization", detail: "Modeling, materials and visual storytelling" },
  { number: "02", title: "Front-end & UX", detail: "Interfaces, responsive systems and interaction" },
  { number: "03", title: "Automation & code", detail: "Tools, workflows and practical software" },
];

export default function Hero() {
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches) return undefined;
    let frame = 0;
    const update = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        document.documentElement.style.setProperty("--hero-parallax-y", `${Math.min(window.scrollY * 0.16, 90)}px`);
        frame = 0;
      });
    };
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      if (frame) window.cancelAnimationFrame(frame);
      document.documentElement.style.removeProperty("--hero-parallax-y");
    };
  }, []);

  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero__grid" aria-hidden="true" />
      <div className="container hero__content">
        <p className="eyebrow">Luca Toniolo <span aria-hidden="true">/</span> Creative technology · São Paulo, Brazil</p>
        <h1 id="hero-title">3D <span>×</span> CODE</h1>
        <p className="hero__lead">
          I connect <strong>visual thinking, software and interaction</strong> to turn ideas
          into clear, functional digital experiences — from the first concept to the final interface.
        </p>
        <div className="hero__availability">
          <span className="hero__availability-dot" aria-hidden="true" />
          Open to junior opportunities and design-to-code collaborations
        </div>
        <div className="hero__specialties" aria-label="Areas of work">
          {disciplines.map((discipline) => (
            <div className="hero__specialty" key={discipline.number}>
              <span>{discipline.number}</span>
              <strong>{discipline.title}</strong>
              <p>{discipline.detail}</p>
            </div>
          ))}
        </div>
        <div className="hero__actions">
          <a className="button button--solid" href="#work">Explore selected work <span aria-hidden="true">↓</span></a>
          <a className="button" href={`${import.meta.env.BASE_URL}curriculo-luca-toniolo.pdf`} onClick={() => tracker.track("resume_open")} target="_blank" rel="noreferrer">
            Resume <span aria-hidden="true">↗</span>
          </a>
          <a className="button" href="https://www.linkedin.com/in/luca-toniolo/" onClick={() => tracker.track("linkedin_click")} target="_blank" rel="noreferrer">
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="hero__bottom">
          <span>LUCA TONIOLO</span>
          <span>3D / FRONT-END / AUTOMATION / DESIGN</span>
        </div>
      </div>
    </section>
  );
}
