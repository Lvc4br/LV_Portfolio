import { Component } from "react";
import { Link } from "react-router-dom";

export default class RouteErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error("A página não pôde ser carregada.", error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <section className="section" role="alert" aria-labelledby="route-error-title">
          <div className="container">
            <div className="not-found__content">
              <p className="eyebrow">ERRO / FALHA AO CARREGAR</p>
              <h1 className="section-title" id="route-error-title">Não foi possível abrir esta página.</h1>
              <p className="section-copy">
                O restante do portfólio pode continuar disponível. Tente recarregar a página ou voltar ao início.
              </p>
              <div className="hero__actions">
                <button className="button button--solid" type="button" onClick={() => window.location.reload()}>
                  Recarregar página
                </button>
                <Link className="button" to="/">Voltar ao início</Link>
              </div>
            </div>
          </div>
        </section>
      );
    }

    return this.props.children;
  }
}
