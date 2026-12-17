import { Link } from "react-router-dom";
import tracker from "../../lib/analytics.js";

export default function Footer() {
  return (
    <footer className="footer atelier-footer">
      <div className="container atelier-footer__conversation">
        <div className="atelier-footer__eyebrow eyebrow">06 / START A CONVERSATION</div>
        <div className="atelier-footer__conversation-copy">
          <h2>Have an idea worth building?</h2>
          <p>Open to opportunities, collaborations and thoughtful conversations across art and technology.</p>
          <Link className="button button--solid" to="/contact">Get in touch <span aria-hidden="true">↗</span></Link>
        </div>
      </div>
      <div className="container atelier-footer__bottom">
        <Link className="atelier-footer__brand" to="/" aria-label="LV Digital Works, início">LV <span>DIGITAL WORKS</span></Link>
        <span className="atelier-footer__copyright">© {new Date().getFullYear()} / INDEPENDENT DIGITAL PRACTICE</span>
        <nav className="atelier-footer__socials" aria-label="Redes profissionais">
          <a href="https://github.com/Lvc4br" onClick={() => tracker.track("github_click")} target="_blank" rel="noreferrer">GITHUB ↗</a>
          <a href="https://www.linkedin.com/in/luca-toniolo/" onClick={() => tracker.track("linkedin_click")} target="_blank" rel="noreferrer">LINKEDIN ↗</a>
          <a href="https://www.behance.net/Toniolo_Luca" onClick={() => tracker.track("behance_click")} target="_blank" rel="noreferrer">BEHANCE ↗</a>
          <Link to="/curriculo">CV ↗</Link>
        </nav>
      </div>
    </footer>
  );
}
