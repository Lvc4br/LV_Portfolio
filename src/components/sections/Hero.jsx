import { useEffect } from "react";
import tracker from "../../lib/analytics.js";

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
    return () => { window.removeEventListener("scroll", update); if (frame) window.cancelAnimationFrame(frame); document.documentElement.style.removeProperty("--hero-parallax-y"); };
  }, []);

  return (
    <section id="home" className="hero">
      <div className="hero__grid" />
      <div className="container hero__content">
        <p className="eyebrow">Luca Toniolo / São Paulo, Brazil</p>
        <h1>
          3D <span>×</span> CODE
        </h1>
        <p className="hero__lead">
          I turn <strong>visual ideas</strong> into digital experiences with clear structure,
          product thinking, and polished front-end execution.
        </p>
        <div className="hero__availability">
          Open to internships, junior front-end roles, and design-to-code collaborations · São Paulo
        </div>
        <div className="hero__actions">
          <a className="button button--solid" href="#work">
            Explore work ↓
          </a>
          <a
            className="button"
            href={`${import.meta.env.BASE_URL}curriculo-luca-toniolo.pdf`}
            onClick={() => tracker.track("resume_open")}
            target="_blank"
            rel="noreferrer"
          >
            Resume ↗
          </a>
          <a
            className="button"
            href="https://www.linkedin.com/in/luca-toniolo/"
            onClick={() => tracker.track("linkedin_click")}
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn ↗
          </a>
        </div>
        <div className="hero__bottom">
          <span>LUCA TONIOLO</span>
          <span>3D / FRONT-END / DESIGN THINKING</span>
        </div>
      </div>
    </section>
  );
}
