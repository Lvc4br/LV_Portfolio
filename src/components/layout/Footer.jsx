import { Link } from "react-router-dom";
import tracker from "../../lib/analytics.js";

export default function Footer() {
  const basePath = import.meta.env.BASE_URL;

  return (
    <footer className="footer atelier-footer">
      <div className="container atelier-footer__top">
        <div className="atelier-footer__statement">
          <Link className="atelier-footer__monogram" to="/" aria-label="LV Digital Works, início">LV</Link>
          <div>
            <span className="eyebrow">LV / DIGITAL WORKS</span>
            <p>Digital experiences<br />through art &amp; engineering.</p>
            <span className="atelier-footer__location">Independent creative practice · São Paulo, Brasil</span>
          </div>
        </div>
        <nav className="atelier-footer__nav" aria-label="Navegação do rodapé">
          <span className="atelier-footer__label">NAVEGAR</span>
          <Link to="/">Home</Link>
          <Link to="/work">Projetos</Link>
          <Link to="/about">Sobre</Link>
          <Link to="/contact">Contato</Link>
          <a href={`${basePath}curriculo`}>Currículo ↗</a>
        </nav>
        <div className="atelier-footer__nav">
          <span className="atelier-footer__label">EM OUTROS LUGARES</span>
          <a href="https://github.com/Lvc4br" onClick={() => tracker.track("github_click")} target="_blank" rel="noreferrer">GitHub ↗</a>
          <a href="https://www.linkedin.com/in/luca-toniolo/" onClick={() => tracker.track("linkedin_click")} target="_blank" rel="noreferrer">LinkedIn ↗</a>
          <a href="https://www.behance.net/Toniolo_Luca" onClick={() => tracker.track("behance_click")} target="_blank" rel="noreferrer">Behance ↗</a>
          <a href="https://www.artstation.com/lvc4br" onClick={() => tracker.track("artstation_click")} target="_blank" rel="noreferrer">ArtStation ↗</a>
          <a href="https://www.therookies.co/u/Lvc4br" onClick={() => tracker.track("therookies_click")} target="_blank" rel="noreferrer">The Rookies ↗</a>
        </div>
      </div>
      <div className="container atelier-footer__bottom">
        <span>© {new Date().getFullYear()} Luca Toniolo / LV Digital Works</span>
        <span>ART &amp; ENGINEERING · BUILT WITH INTENTION</span>
        <Link to="/privacidade">Privacidade</Link>
      </div>
    </footer>
  );
}
