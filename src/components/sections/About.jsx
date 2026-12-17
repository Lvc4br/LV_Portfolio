import { Link } from "react-router-dom";
export default function About() {
  return <section id="about" className="home-about-cta page-width">
    <div><p className="eyebrow">A pessoa por trás do trabalho</p><h2>Curioso com a imagem.<br />Preciso com o sistema.</h2></div>
    <div className="home-about-copy"><p>Luca Toniolo é um criador independente que atua na interseção entre criação visual e desenvolvimento de software.</p><div className="home-about-links"><Link to="/about">Mais sobre Luca <span aria-hidden="true">→</span></Link><Link to="/contact">Iniciar uma conversa <span aria-hidden="true">→</span></Link></div></div>
  </section>;
}