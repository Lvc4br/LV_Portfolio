import { Link } from "react-router-dom";
export default function About() {
  return <section id="about" className="home-about-cta page-width">
    <div><p className="eyebrow">The person behind the practice</p><h2>Curious about the image.<br />Precise about the system.</h2></div>
    <div className="home-about-copy"><p>Luca Toniolo is an individual creative technologist working across the intersection of visual creation and software development.</p><div className="home-about-links"><Link to="/about">More about Luca <span aria-hidden="true">→</span></Link><Link to="/contact">Start a conversation <span aria-hidden="true">→</span></Link></div></div>
  </section>;
}