import { Link } from "react-router-dom";
import tracker from "../../lib/analytics.js";

export default function Footer() {
  return (
    <footer className="footer atelier-footer">
      <div className="container atelier-footer__conversation">
        <div className="atelier-footer__eyebrow eyebrow">06 / VAMOS CONVERSAR</div>
        <div className="atelier-footer__conversation-copy">
          <h2>Tem uma ideia que vale a pena desenvolver?</h2>
          <p>Aberto a oportunidades, colaborações e conversas sobre arte e tecnologia.</p>
          <Link className="button button--solid" to="/contact">Entre em contato <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
      <div className="container atelier-footer__bottom">
        <Link className="atelier-footer__brand" to="/" aria-label="LV Digital Works, início">LV <span>DIGITAL WORKS</span></Link>
        <span className="atelier-footer__copyright">© {new Date().getFullYear()} / PRÁTICA DIGITAL INDEPENDENTE</span>
        <nav className="atelier-footer__socials" aria-label="Redes profissionais">
          <a href="https://github.com/Lvc4br" onClick={() => tracker.track("github_click")} target="_blank" rel="noreferrer">GITHUB ↗</a>
          <a href="https://www.linkedin.com/in/luca-toniolo/" onClick={() => tracker.track("linkedin_click")} target="_blank" rel="noreferrer">LINKEDIN ↗</a>
          <a href="https://www.behance.net/Toniolo_Luca" onClick={() => tracker.track("behance_click")} target="_blank" rel="noreferrer">BEHANCE ↗</a>
          <Link to="/curriculo">CURRÍCULO ↗</Link>
        </nav>
      </div>
    </footer>
  );
}
