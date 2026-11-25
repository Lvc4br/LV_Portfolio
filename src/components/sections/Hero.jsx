import { useEffect, useRef, useState } from "react";
import tracker from "../../lib/analytics.js";
import { projects } from "../../data/projects.js";

const disciplines = [
  { title: "3D e visualização", detail: "Modelagem, materiais e narrativa visual" },
  { title: "Front-end e UX", detail: "Interfaces, sistemas responsivos e interação" },
  { title: "Automação e programação", detail: "Ferramentas, fluxos de trabalho e software" },
];

// The home carousel is a portfolio showcase: only finished projects with visual evidence.
const featuredProjects = ["atem-mini-pro", "planetary-scene", "laser-study", "handheld-console", "coca-cola-bottle"]
  .map((id) => projects.find((project) => project.id === id))
  .filter((project) => project?.status === "Complete" && project.image);

export default function Hero() {
  const carouselRef = useRef(null);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel || featuredProjects.length < 2) return undefined;
    const motionPreference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let timer = null;
    let isInView = true;
    const syncTimer = () => {
      window.clearInterval(timer);
      timer = null;
      if (!motionPreference?.matches && isInView && document.visibilityState === "visible") {
        timer = window.setInterval(() => setActiveImage((current) => (current + 1) % featuredProjects.length), 6500);
      }
    };
    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => { isInView = entry.isIntersecting; syncTimer(); }, { threshold: 0.1 })
      : null;
    observer?.observe(carousel);
    document.addEventListener("visibilitychange", syncTimer);
    motionPreference?.addEventListener?.("change", syncTimer);
    syncTimer();
    return () => {
      window.clearInterval(timer);
      observer?.disconnect();
      document.removeEventListener("visibilitychange", syncTimer);
      motionPreference?.removeEventListener?.("change", syncTimer);
    };
  }, []);

  useEffect(() => {
    const section = carouselRef.current?.parentElement;
    const motionPreference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!section || motionPreference?.matches) return undefined;
    let frame = 0;
    const onPointerMove = (event) => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const bounds = section.getBoundingClientRect();
        const x = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
        const y = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;
        section.style.setProperty("--hero-depth-x", (x * 10).toFixed(2) + "px");
        section.style.setProperty("--hero-depth-y", (y * 8).toFixed(2) + "px");
        frame = 0;
      });
    };
    const onPointerLeave = () => {
      section.style.setProperty("--hero-depth-x", "0px");
      section.style.setProperty("--hero-depth-y", "0px");
    };
    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave);
    const update = () => {
      if (frame || motionPreference?.matches) return;
      frame = window.requestAnimationFrame(() => {
        document.documentElement.style.setProperty("--hero-parallax-y", `${Math.min(window.scrollY * 0.12, 72)}px`);
        frame = 0;
      });
    };
    let listening = false;
    const syncParallax = () => {
      if (motionPreference?.matches) {
        if (listening) window.removeEventListener("scroll", update);
        listening = false;
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
        document.documentElement.style.removeProperty("--hero-parallax-y");
      } else if (!listening) {
        window.addEventListener("scroll", update, { passive: true });
        listening = true;
      }
    };
    motionPreference?.addEventListener?.("change", syncParallax);
    syncParallax();
    return () => {
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerleave", onPointerLeave);
      if (frame) window.cancelAnimationFrame(frame);
      section.style.removeProperty("--hero-depth-x");
      section.style.removeProperty("--hero-depth-y");
      motionPreference?.removeEventListener?.("change", syncParallax);
      if (listening) window.removeEventListener("scroll", update);
      document.documentElement.style.removeProperty("--hero-parallax-y");
    };
  }, []);

  const activeProject = featuredProjects[activeImage] || featuredProjects[0];

  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero__carousel" ref={carouselRef} aria-label="Projetos concluídos em destaque">
        {featuredProjects.map((project, index) => (
          <figure className={`hero__slide${index === activeImage ? " is-active" : ""}`} key={project.id} aria-hidden={index !== activeImage}>
            <img src={project.image} alt={project.imageAlt || `Projeto ${project.title}`} loading={index === 0 ? "eager" : "lazy"} fetchPriority={index === 0 ? "high" : "auto"} decoding="async" />
          </figure>
        ))}
      </div>
      <div className="hero__grid" aria-hidden="true" />
      <div className="container hero__content">
        <p className="eyebrow">Luca Toniolo <span aria-hidden="true">/</span> Tecnologia criativa · São Paulo, Brasil</p>
        <h1 id="hero-title">3D <span>×</span> CÓDIGO</h1>
        <p className="hero__lead">
          Conecto <strong>pensamento visual, software e interação</strong> para transformar ideias
          em experiências digitais claras e funcionais — do primeiro conceito à interface final.
        </p>
        <div className="hero__availability">
          <span className="hero__availability-dot" aria-hidden="true" />
          Aberto a oportunidades júnior e colaborações de design à programação
        </div>
        <div className="hero__specialties" aria-label="Áreas de atuação">
          {disciplines.map((discipline) => (
            <div className="hero__specialty" key={discipline.title}>
              <strong>{discipline.title}</strong>
              <p>{discipline.detail}</p>
            </div>
          ))}
        </div>
        <div className="hero__actions">
          <a className="button button--solid" href="#work">Ver projetos selecionados <span aria-hidden="true">↓</span></a>
          <a className="button" href={`${import.meta.env.BASE_URL}curriculo`} onClick={() => tracker.track("resume_open")} target="_blank" rel="noreferrer">Ver currículo <span aria-hidden="true">↗</span></a>
          <a className="button" href="https://www.linkedin.com/in/luca-toniolo/" onClick={() => tracker.track("linkedin_click")} target="_blank" rel="noreferrer">LinkedIn <span aria-hidden="true">↗</span></a>
        </div>
        <div className="hero__showcase" aria-live="polite">
          <div className="hero__showcase-meta">
            <span>PROJETO CONCLUÍDO · {String(activeImage + 1).padStart(2, "0")} / {String(featuredProjects.length).padStart(2, "0")}</span>
            <strong>{activeProject?.title}</strong>
          </div>
          <div className="hero__showcase-track" aria-hidden="true"><span style={{ width: `${((activeImage + 1) / featuredProjects.length) * 100}%` }} /></div>
          <div className="hero__showcase-dots" role="group" aria-label="Selecionar projeto em destaque">
            {featuredProjects.map((project, index) => (
              <button key={project.id} type="button" aria-label={`Mostrar projeto ${project.title}`} aria-pressed={activeImage === index} onClick={() => setActiveImage(index)} />
            ))}
          </div>
        </div>
        <div className="hero__bottom">
          <span>LUCA TONIOLO</span>
          <span>3D / FRONT-END / AUTOMAÇÃO / DESIGN</span>
        </div>
      </div>
    </section>
  );
}
