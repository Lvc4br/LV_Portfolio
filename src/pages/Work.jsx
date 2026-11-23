import { Link } from "react-router-dom";
import atemImage from "../assets/atem-mini-pro/atem_mini_pro.webp";
import iceCreamImage from "../assets/ice-cream-panda/pw_project (1).webp";

export default function Work() {
  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">Work</span>
          <div>
            <h1 className="section-title">Selected work.</h1>
            <p className="section-copy">
              Explore my 3D and programming work, including web projects shaped
              by design and user experience.
            </p>
          </div>
        </div>

        <div className="work-grid">
          <Link className="project-card" to="/work/3d">
            <div className="project-card__visual visual--product">
              <img src={atemImage} alt="ATEM Mini Pro 3D render" loading="lazy" />
              <span>01</span>
              <i>3D</i>
            </div>
            <div className="project-card__body">
              <div><p className="mono">3D</p><h3>3D Work</h3></div>
              <span className="project-card__arrow">↗</span>
            </div>
          </Link>

          <Link className="project-card" to="/work/code">
            <div className="project-card__visual visual--code">
              <img src={iceCreamImage} alt="Prévia do projeto de interface Ice Cream Panda" loading="lazy" />
              <span>02</span>
              <i>Code</i>
            </div>
            <div className="project-card__body">
              <div><p className="mono">HTML · CSS · JavaScript</p><h3>Programming Work</h3></div>
              <span className="project-card__arrow">↗</span>
            </div>
          </Link>

        </div>
      </div>
    </section>
  );
}
