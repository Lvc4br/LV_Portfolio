import { Link } from "react-router-dom";
import "../styles/pages/NotFound.css";

export default function NotFound() {
  return (
    <section className="section not-found">
      <div className="container">
        <div className="not-found__content">
          <p className="eyebrow">404 / Página não encontrada</p>
          <h1 className="section-title">Esta página não existe.</h1>
          <p className="section-copy">
            O link pode estar desatualizado ou a página pode ter mudado de endereço.
          </p>
          <Link className="button button--solid" to="/">
            Voltar ao início
          </Link>
        </div>
      </div>
    </section>
  );
}
