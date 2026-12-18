import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem("portfolio-theme");
      return saved === "dark" || saved === "light" ? saved : "light";
    } catch { return "light"; }
  });
  const menuButtonRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#17191C" : "#F0EFEC");
    try { localStorage.setItem("portfolio-theme", theme); } catch { /* Theme remains active for this session. */ }
  }, [theme]);

  useEffect(() => {
    if (!open) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <header className="nav">
      <div className="container nav__inner">
        <NavLink className="nav__brand" to="/" end onClick={closeMenu} aria-label="LV Digital Works — Início">
          LV <span>DIGITAL WORKS</span>
        </NavLink>
        <nav id="primary-navigation" aria-label="Navegação principal" className={open ? "nav__links is-open" : "nav__links"}>
          <NavLink to="/work" end onClick={closeMenu}>Projetos</NavLink>
          <NavLink to="/about" onClick={closeMenu}>Sobre</NavLink>
          <NavLink to="/lab" onClick={closeMenu}>Laboratório</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contato</NavLink>
        </nav>
        <div className="nav__tools">
          <button className="nav__theme" type="button" onClick={() => setTheme(value => value === "dark" ? "light" : "dark")} aria-label={`Mudar para o tema ${theme === "dark" ? "claro" : "escuro"}`} aria-pressed={theme === "light"} title={`Mudar para o tema ${theme === "dark" ? "claro" : "escuro"}`}>
            {theme === "dark" ? "CLARO +" : "ESCURO −"}
          </button>
          <NavLink className="nav__contact" to="/contact" onClick={closeMenu}>Vamos conversar <span aria-hidden="true">↗</span></NavLink>
          <button ref={menuButtonRef} type="button" className="nav__menu" onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls="primary-navigation">
            {open ? "Fechar" : "Menu"}
          </button>
        </div>
      </div>
    </header>
  );
}
