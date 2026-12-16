import { useEffect, useRef, useState } from "react";
import { NavLink } from "react-router-dom";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = "light";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#F1F0EC");
  }, []);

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
        <NavLink className="nav__brand" to="/" end onClick={closeMenu} aria-label="LV Digital Works — Home">
          LV<span> / DIGITAL WORKS</span>
        </NavLink>
        <nav id="primary-navigation" aria-label="Main navigation" className={open ? "nav__links is-open" : "nav__links"}>
          <NavLink to="/work" end onClick={closeMenu}>Work</NavLink>
          <NavLink to="/about" onClick={closeMenu}>About</NavLink>
          <NavLink to="/contact" onClick={closeMenu}>Contact</NavLink>
        </nav>
        <button ref={menuButtonRef} type="button" className="nav__menu" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-controls="primary-navigation">
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}
