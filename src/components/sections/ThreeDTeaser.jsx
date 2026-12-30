import { Link } from "react-router-dom";
import cubeModelUrl from "../../../assets/cubo.glb?url";
import ThreeJSViewer from "./ThreeJSViewer.jsx";

const items = [["Modelagem", "modelagem"], ["Materiais", "materiais"], ["Iluminação", "iluminacao"], ["Ambientes", "ambientes"], ["Procedural 3D", "procedural"], ["Visualização", "visualizacao"]];

export default function ThreeD() {
  return (
    <section id="three-d" className="section dark-section">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">3D / Visualização</span>
          <div>
            <h2 className="section-title">Uso o 3D para transformar ideias técnicas em sistemas visuais.</h2>
            <p className="section-copy">O objetivo não é mostrar apenas a renderização final. Quero apresentar o processo por trás dela: geometria, materiais, iluminação, composição e iteração.</p>
          </div>
        </div>
        <div className="three-d__layout">
          <div className="three-d__statement">BLENDER<span>COMO FERRAMENTA CRIATIVA E TÉCNICA.</span></div>
          <div className="three-d__list">
            {items.map(([item, id], i) => (
              <Link to={`/work/3d#${id}`} key={id}>
                <span>{String(i + 1).padStart(2, "0")}</span><strong>{item}</strong><b aria-hidden="true">↗</b>
              </Link>
            ))}
          </div>
        </div>
        <div className="three-d__viewer">
          <ThreeJSViewer modelUrl={cubeModelUrl} modelTitle="Cubo de teste" compact autoStart />
        </div>
      </div>
    </section>
  );
}
