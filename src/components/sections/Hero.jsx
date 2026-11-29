import { useEffect, useRef, useState } from "react";
import tracker from "../../lib/analytics.js";
import { projects } from "../../data/projects.js";

const disciplines = [
  { title: "3D e Technical Art", detail: "Modelagem, materiais e visualização interativa" },
  { title: "Desenvolvimento de sistemas", detail: "APIs, aplicações web e arquitetura de software" },
  { title: "IA e automação", detail: "Ferramentas, análise e fluxos de trabalho inteligentes" },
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
          <a className="button" href={`${import.meta.env.BASE_URL}curriculo`} onClick={() => tracker.track("resume_open")}>Ver currículo <span aria-hidden="true">→</span></a>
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
