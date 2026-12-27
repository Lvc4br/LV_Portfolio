import { Link } from "react-router-dom";
import Contact from "../components/sections/Contact.jsx";
const contactLinks = [
  { name:"GitHub",handle:"@Lvc4br",href:"https://github.com/Lvc4br",note:"Código e desenvolvimento de software" },
  { name:"LinkedIn",handle:"Luca Toniolo",href:"https://linkedin.com/in/luca-toniolo",note:"Perfil profissional" },
  { name:"Behance",handle:"Toniolo_Luca",href:"https://behance.net/Toniolo_Luca",note:"Trabalhos visuais e projetos criativos" },
  { name:"ArtStation",handle:"lvc4br",href:"https://artstation.com/lvc4br",note:"Portfólio de arte digital" },
  { name:"The Rookies",handle:"Lvc4br",href:"https://therookies.co/u/Lvc4br",note:"Comunidade de aprendizado criativo" },
  { name:"Portfolio",handle:"lvc4br.github.io/LV_Portfolio",href:"https://lvc4br.github.io/LV_Portfolio/",note:"Site público do portfólio" },
];
export default function ContactPage() {
  return <div className="editorial-page">
    <section className="contact-hero page-width"><p className="eyebrow">Contato / Canais oficiais</p><div className="contact-hero-grid"><h1>Vamos começar<br />pelo <em>trabalho.</em></h1><div><p>Para oportunidades profissionais, conversas sobre projetos e colaborações, envie uma mensagem diretamente pelo formulário. Você também pode acompanhar meus trabalhos e falar comigo pelo LinkedIn.</p><p className="contact-note">As mensagens do formulário são encaminhadas à API própria do portfólio e armazenadas no banco PostgreSQL. Os perfis públicos também permanecem disponíveis para contato e para conhecer melhor meus trabalhos.</p></div></div></section>
    <Contact />
    <section className="contact-links-section page-width"><div className="contact-links-intro"><h2>Encontre Luca em outras plataformas</h2><p>Os perfis externos são abertos em uma nova aba.</p></div><div className="contact-link-list">{contactLinks.map(link=><a key={link.name} href={link.href} target="_blank" rel="noreferrer" className="contact-link-row"><span className="contact-link-name">{link.name}</span><span className="contact-link-note">{link.note}</span><span className="contact-link-handle">{link.handle}</span><span aria-hidden="true">↗</span><span className="sr-only">(abre em uma nova aba)</span></a>)}</div></section>
    <section className="contact-closing page-width"><div className="contact-closing-mark" aria-hidden="true">LV</div><div><p className="eyebrow">LV Digital Works</p><h2>Arte e engenharia,<br />na mesma perspectiva.</h2><div><Link to="/curriculo">Visualizar currículo ↗</Link><span aria-hidden="true"> · </span><Link to="/work">Voltar aos projetos ↗</Link></div></div></section>
  </div>;
}