import { Link } from "react-router-dom";
import Contact from "../components/sections/Contact.jsx";
const contactLinks = [
  { name:"GitHub",handle:"@Lvc4br",href:"https://github.com/Lvc4br",note:"Code & software exploration" },
  { name:"LinkedIn",handle:"Luca Toniolo",href:"https://linkedin.com/in/luca-toniolo",note:"Professional profile" },
  { name:"Behance",handle:"Toniolo_Luca",href:"https://behance.net/Toniolo_Luca",note:"Visual work & creative projects" },
  { name:"ArtStation",handle:"lvc4br",href:"https://artstation.com/lvc4br",note:"Digital art portfolio" },
  { name:"The Rookies",handle:"Lvc4br",href:"https://therookies.co/u/Lvc4br",note:"Creative learning community" },
  { name:"Portfolio",handle:"luca-toniolo.vercel.app",href:"https://luca-toniolo.vercel.app",note:"Additional portfolio destination" },
];
export default function ContactPage() {
  return <div className="editorial-page">
    <section className="contact-hero page-width"><p className="eyebrow">Contact / Verified destinations</p><div className="contact-hero-grid"><h1>Let’s start<br />with the <em>work.</em></h1><div><p>For professional opportunities, project conversations and collaborations, send a message through the portfolio form.</p><p className="contact-note">Messages are intended to be handled by the portfolio contact service. Public profiles are secondary ways to learn more about the work.</p></div></div></section>
    <Contact />
    <section className="contact-links-section page-width"><div className="contact-links-intro"><h2>Find Luca elsewhere</h2><p>External profiles open in a new tab.</p></div><div className="contact-link-list">{contactLinks.map(link=><a key={link.name} href={link.href} target="_blank" rel="noreferrer" className="contact-link-row"><span className="contact-link-name">{link.name}</span><span className="contact-link-note">{link.note}</span><span className="contact-link-handle">{link.handle}</span><span aria-hidden="true">↗</span><span className="sr-only">(opens in a new tab)</span></a>)}</div></section>
    <section className="contact-closing page-width"><div className="contact-closing-mark" aria-hidden="true">LV</div><div><p className="eyebrow">LV Digital Works</p><h2>Art &amp; engineering,<br />held in the same frame.</h2><div><Link to="/curriculo">Visualizar currículo ↗</Link><span aria-hidden="true"> · </span><Link to="/work">Return to selected work ↗</Link></div></div></section>
  </div>;
}