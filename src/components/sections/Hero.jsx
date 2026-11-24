import { useEffect, useRef, useState } from "react";
import tracker from "../../lib/analytics.js";

const disciplines = [
  { title: "3D e visualização", detail: "Modelagem, materiais e narrativa visual" },
  { title: "Front-end e UX", detail: "Interfaces, sistemas responsivos e interatividade" },
  { title: "Automação e programação", detail: "Ferramentas, fluxos de trabalho e software aplicado" },
];

const heroImages = [
  { src: new URL("../../assets/untitled.webp", import.meta.url).href, alt: "" },
  { src: new URL("../../assets/Untitled2.webp", import.meta.url).href, alt: "" },
];

export default function Hero() {
  const carouselRef = useRef(null);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel || heroImages.length < 2) return undefined;

    const motionPreference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    let timer = null;
    let isInView = true;

    const syncTimer = () => {
      window.clearInterval(timer);
      timer = null;
      if (!motionPreference?.matches && isInView && document.visibilityState === "visible") {
        timer = window.setInterval(() => {
          setActiveImage((current) => (current + 1) % heroImages.length);
        }, 7000);
      }
    };

    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => {
          isInView = entry.isIntersecting;
          syncTimer();
        }, { threshold: 0.1 })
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
        section.style.setProperty("--hero-depth-x", (x * 12).toFixed(2) + "px");
        section.style.setProperty("--hero-depth-y", (y * 10).toFixed(2) + "px");
        frame = 0;
      });
    };
    const onPointerLeave = () => {
      section.style.setProperty("--hero-depth-x", "0px");
      section.style.setProperty("--hero-depth-y", "0px");
    };
    section.addEventListener("pointermove", onPointerMove, { passive: true });
    section.addEventListener("pointerleave", onPointerLeave);
    let listening = false;

    const update = () => {
      if (frame || motionPreference?.matches) return;
      frame = window.requestAnimationFrame(() => {
        document.documentElement.style.setProperty("--hero-parallax-y", `${Math.min(window.scrollY * 0.16, 90)}px`);
        frame = 0;
      });
    };

    const syncParallax = () => {
      if (motionPreference?.matches) {
        if (listening) window.removeEventListener("scroll", update);
        listening = false;
        if (frame) window.cancelAnimationFrame(frame);
        frame = 0;
        document.documentElement.style.removeProperty("--hero-parallax-y");
        return;
      }

      if (!listening) {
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
      if (frame) window.cancelAnimationFrame(frame);
      document.documentElement.style.removeProperty("--hero-parallax-y");
    };
  }, []);

  return (
    <section id="home" className="hero" aria-labelledby="hero-title">
      <div className="hero__carousel" ref={carouselRef} aria-hidden="true">
        {heroImages.map((image, index) => (
          <img
            className={`hero__slide${index === activeImage ? " is-active" : ""}`}
            key={image.src}
            src={image.src}
            alt={image.alt}
            loading={index === 0 ? "eager" : "lazy"}
            fetchPriority={index === 0 ? "high" : "auto"}
            decoding="async"
          />
        ))}
      </div>
      <div className="hero__grid" aria-hidden="true" />
      <div className="container hero__content">
        <p className="eyebrow">Luca Toniolo <span aria-hidden="true">/</span> Tecnologia criativa · São Paulo, Brasil</p>
        <h1 id="hero-title">3D <span>×</span> CÓDIGO</h1>
        <p className="hero__lead">
          Conecto <strong>pensamento visual, software e interatividade</strong> para transformar ideias
          em experiências digitais claras e funcionais — do conceito inicial à interface final.
        </p>
        <div className="hero__availability">
          <span className="hero__availability-dot" aria-hidden="true" />
          Aberto a oportunidades para profissionais em início de carreira e colaborações entre design e desenvolvimento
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
          <a className="button button--solid" href="#work">Ver projetos em destaque <span aria-hidden="true">↓</span></a>
          <a className="button" href={`${import.meta.env.BASE_URL}curriculo-luca-toniolo.pdf`} onClick={() => tracker.track("resume_open")} target="_blank" rel="noreferrer">
            Currículo <span aria-hidden="true">↗</span>
          </a>
          <a className="button" href="https://www.linkedin.com/in/luca-toniolo/" onClick={() => tracker.track("linkedin_click")} target="_blank" rel="noreferrer">
            LinkedIn <span aria-hidden="true">↗</span>
          </a>
        </div>
        <div className="hero__bottom">
          <span>LUCA TONIOLO</span>
          <span>3D / FRONT-END / AUTOMAÇÃO / DESIGN</span>
        </div>
      </div>
    </section>
  );
}
