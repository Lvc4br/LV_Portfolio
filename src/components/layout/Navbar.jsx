import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import tracker from "../../lib/analytics.js";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("portfolio-theme") || "dark";
    } catch {
      return "dark";
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("portfolio-theme", theme);
    } catch {
      // Theme remains available for the current session when storage is blocked.
    }
  }, [theme]);

  useEffect(() => {\n    const sections = ["about", "contact"].map((id) => document.getElementById(id)).filter(Boolean);\n    if (!sections.length || typeof IntersectionObserver === "undefined") return undefined;\n    const observer = new IntersectionObserver((entries) => {\n      const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];\n      if (visible) setActiveSection(visible.target.id);\n    }, { rootMargin: "-35% 0px -45% 0px", threshold: [0, .2, .5, .8] });\n    sections.forEach((section) => observer.observe(section));\n    return () => observer.disconnect();\n  }, []);\n\n  const closeMenu = () => {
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
        <NavLink className="nav__brand" to="/" end onClick={closeMenu} aria-label="LT. — Home">LT<span>.</span></NavLink>
        <nav id="primary-navigation" aria-label="Main navigation" className={open ? "nav__links is-open" : "nav__links"}>
          <NavLink to="/work" end onClick={closeMenu}>Work</NavLink>
          <NavLink to="/work/3d" onClick={closeMenu}>3D</NavLink>
          <NavLink to="/work/code" onClick={closeMenu}>Code</NavLink>
          <NavLink to="/" state={{ scrollTo: "about" }} onClick={closeMenu} className={() => activeSection === "about" ? "active" : ""}>About</NavLink>
          <NavLink to="/" state={{ scrollTo: "contact" }} onClick={goToContact} className={() => activeSection === "contact" ? "active" : ""}>Contact</NavLink>
        </nav>
        <button
          className="nav__theme"
          type="button"
          onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
          aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          aria-pressed={theme === "light"}
          title={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
        >
          {theme === "dark" ? "LIGHT +" : "DARK −"}
        </button>
        <button
          type="button"
          className="nav__menu"
          onClick={() => setOpen((isOpen) => !isOpen)}
          aria-expanded={open}
          aria-controls="primary-navigation"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>
    </header>
  );
}
