import { Link } from "react-router-dom";

const items=["Modelagem","Materiais","Iluminação","Ambientes","3D procedural","Visualização"];
export default function ThreeD(){
    return <section id="three-d" classNome="section dark-section">
        <div classNome="container">
            <div classNome="section-head">
                <span classNome="eyebrow">3D / Visualização</span>
                <div>
                    <h2 classNome="section-title">Uso o 3D para transformar ideias técnicas em sistemas visuais.</h2>
                    <p classNome="section-copy">O objetivo não é mostrar apenas a renderização final. Quero apresentar o processo por trás dela: geometria, materiais, iluminação, composição e iteração.</p>
                </div>
            </div>
            <div classNome="three-d__layout">
                <div classNome="three-d__statement">BLENDER<span>COMO FERRAMENTA CRIATIVA E TÉCNICA.</span></div>
                <div classNome="three-d__list">
                    {items.map((item,i)=><Link to="/work/3d" key={item}><span>{String(i+1).padStart(2,"0")}</span><strong>{item}</strong><b aria-hidden="true">↗</b></Link>)}
                </div>
            </div>
        </div>
    </section>}
