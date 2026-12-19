import { useNavigate } from "react-router-dom";
import tracker from "../../lib/analytics.js";

const socialLinks = [
  { label: "GitHub", href: "https://github.com/Lvc4br", event: "github_click" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/luca-toniolo/", event: "linkedin_click" },
  { label: "ArtStation", href: "https://www.artstation.com/lvc4br", event: "artstation_click" },
  { label: "Behance", href: "https://www.behance.net/Toniolo_Luca", event: "behance_click" },
  { label: "The Rookies", href: "https://www.therookies.co/u/Lvc4br", event: "therookies_click" },
];

export default function Footer() {
  const navigate = useNavigate();
  const basePath = import.meta.env.BASE_URL;

  const goToContact = (event) => {
    event.preventDefault();
    tracker.track("contact_click");
    navigate("/", { state: { scrollTo: "contact" } });
  };

  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__intro">
          <a className="footer__logo" href={basePath} aria-label="Luca Toniolo — início">
            LUCA TONIOLO<span>.</span>
          </a>
          <p>Desenvolvimento de sistemas, tecnologia criativa e computação gráfica 3D.</p>
          <a className="footer__cv" href={`${basePath}curriculo`}>
            Ver currículo completo <span aria-hidden="true">↗</span>
          </a>
        </div>

        <nav className="footer__column" aria-label="Navegação do rodapé">
          <span className="footer__heading">Explorar</span>
          <a href={basePath}>Início</a>
          <a href={`${basePath}work`}>Projetos</a>
          <a href={`${basePath}academic`}>Jornada</a>
          <a href={`${basePath}experience`}>Experiência</a>
          <a href={`${basePath}lab`}>Laboratório</a>
        </nav>

        <nav className="footer__column" aria-label="Redes profissionais e contato">
          <span className="footer__heading">Conectar</span>
          {socialLinks.map((item) => (
            <a key={item.label} href={item.href} onClick={() => tracker.track(item.event)} target="_blank" rel="noreferrer">
              {item.label} ↗
            </a>
          ))}
          <a href="#contact" onClick={goToContact}>Contato ↗</a>
        </nav>
      </div>

      <div className="container footer__bottom">
        <span>São Paulo, Brasil</span>
        <span>© {new Date().getFullYear()} Luca Toniolo · Todos os direitos reservados</span>
        <a href={`${basePath}privacidade`}>Privacidade</a>
      </div>
    </footer>
  );
}
