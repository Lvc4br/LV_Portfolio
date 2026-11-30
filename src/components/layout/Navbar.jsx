import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import tracker from "../../lib/analytics.js";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("portfolio-theme");
      if (saved === "dark" || saved === "light") return saved;
    } catch {
      // Fall back to the operating-system preference.
    }
    return window.matchMedia?.("(prefers-color-scheme: light)").matches ? "light" : "dark";
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    themeColor?.setAttribute("content", theme === "dark" ? "#17191C" : "#F0EFEC");
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Theme remains available for the current session when storage is blocked.
    }
  }, [theme]);

  useEffect(() => {
    const sections = ["about", "contact"].map((id) => document.getElementById(id)).filter(Boolean);
    if (!sections.length || typeof IntersectionObserver === "undefined") return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveSection(visible.target.id);
    }, { rootMargin: "-35% 0px -45% 0px", threshold: [0, .2, .5, .8] });
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  const closeMenu = () => {
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open]);

  const goToContact = () => {
    tracker.track("contact_click");
    closeMenu();
  };

  return (
    <header className="nav">
      <div className="container nav__inner">
        <NavLink className="nav__brand" to="/" end onClick={() => { closeMenu(); window.scrollTo(0, 0); }} aria-label="LT. — Início">LT<span>.</span></NavLink>
        <nav id="primary-navigation" aria-label="Navegação principal" className={open ? "nav__links is-open" : "nav__links"}>
          <NavLink to="/work" end onClick={closeMenu} >Projetos</NavLink>
          <NavLink to="/academic" onClick={closeMenu}>Jornada</NavLink>
          <NavLink to="/lab" onClick={closeMenu}>Lab</NavLink>
          <NavLink to="/work/3d" onClick={closeMenu}>3D</NavLink>
          <NavLink to="/work/code" onClick={closeMenu} >Código</NavLink>
          <NavLink to="/" state={{ scrollTo: "about" }} onClick={closeMenu} className={() => activeSection === "about" ? "active" : ""} >Sobre</NavLink>
          <NavLink to="/" state={{ scrollTo: "contact" }} onClick={goToContact} className={() => activeSection === "contact" ? "active" : ""} >Contato</NavLink>
        </nav>
        <button
          className="nav__theme"
          type="button"
          onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
          aria-label={`Mudar para o tema ${theme === "dark" ? "claro" : "escuro"}`}
          aria-pressed={theme === "light"}
          title={`Mudar para o tema ${theme === "dark" ? "claro" : "escuro"}`}
        >
          {theme === "dark" ? "CLARO +" : "ESCURO −"}
        </button>
        <button
          type="button"
          className="nav__menu"
          onClick={() => setOpen((isOpen) => !isOpen)}
          aria-expanded={open}
          aria-controls="primary-navigation"
        >
          {open ? "Fechar" : "Menu"}
        </button>
      </div>
    </header>
  );
}
