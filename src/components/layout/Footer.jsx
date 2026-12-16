import { Link } from "react-router-dom";
import tracker from "../../lib/analytics.js";

export default function Footer() {
  const basePath = import.meta.env.BASE_URL;



  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div>
          <Link className="footer__logo" to="/">LV<span> / DIGITAL WORKS</span></Link>
          <p>Digital experiences through art &amp; engineering.</p>
        </div>
        <div className="footer__links">
          <a href="https://github.com/Lvc4br" onClick={() => tracker.track("github_click")} target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
          <a href={`${basePath}curriculo`}>Currículo ↗</a>
          <a href={`${basePath}academic`}>Formação ↗</a>
          <a href={`${basePath}experience`}>Experiência ↗</a>
          <a href={`${basePath}lab`}>Laboratório ↗</a>
          <a href={`${basePath}privacidade`}>Privacidade</a>
          <Link to="/contact">Contato ↗</Link>
          <a href="https://www.linkedin.com/in/luca-toniolo/" onClick={() => tracker.track("linkedin_click")} target="_blank" rel="noreferrer">
            LinkedIn ↗
          </a>
          <a href="https://www.artstation.com/lvc4br" onClick={() => tracker.track("artstation_click")} target="_blank" rel="noreferrer">
            ArtStation ↗
          </a>
          <a href="https://www.behance.net/Toniolo_Luca" onClick={() => tracker.track("behance_click")} target="_blank" rel="noreferrer">
            Behance ↗
          </a>
          <a href="https://www.therookies.co/u/Lvc4br" onClick={() => tracker.track("therookies_click")} target="_blank" rel="noreferrer">
            The Rookies ↗
          </a>
        </div>
        <div className="footer__meta">
          <span>São Paulo, Brasil</span>
          <span>© {new Date().getFullYear()} Luca Toniolo</span>
        </div>
      </div>
    </footer>
  );
}
