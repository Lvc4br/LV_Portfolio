import { useState } from "react";
import { Link } from "react-router-dom";

export default function InteractiveLab() {
  const [radius, setRadius] = useState(42);
  const [glow, setGlow] = useState(55);
  const [rotation, setRotation] = useState(18);

  return (
    <>
      <section className="section journey-hero">
        <div className="container">
          <p className="eyebrow">Laboratório interativo / Experimentos</p>
          <h1 className="section-title">Teste.<br />Explore. Modifique.</h1>
          <p className="section-copy">Um espaço para experimentar parâmetros visuais no navegador. Os controles alteram a demonstração em tempo real.</p>
        </div>
      </section>
      <section className="section journey-section">
        <div className="container">
          <div className="section-head"><span className="eyebrow">01 / Playground ao vivo</span><div><h2 className="section-title">Forma e luz.</h2><p className="section-copy">Ajuste os parâmetros e observe a prévia mudar instantaneamente.</p></div></div>
          <div className="playground">
            <div className="playground__preview" role="img" aria-label={`Prévia visual: raio ${radius}px, brilho ${glow}%, rotação ${rotation} graus`}>
              <div className="playground__orb" style={{width:`${radius * 2}px`,height:`${radius * 2}px`,transform:`rotate(${rotation}deg)`,boxShadow:`0 0 ${glow * 1.5}px rgba(197,204,211,${glow / 100})`}} />
              <span>PRÉVIA AO VIVO</span>
            </div>
            <div className="playground__controls">
              <label htmlFor="lab-radius">Raio <output htmlFor="lab-radius">{radius}px</output><input id="lab-radius" type="range" min="24" max="90" value={radius} onChange={event=>setRadius(Number(event.target.value))}/></label>
              <label htmlFor="lab-glow">Brilho <output htmlFor="lab-glow">{glow}%</output><input id="lab-glow" type="range" min="0" max="100" value={glow} onChange={event=>setGlow(Number(event.target.value))}/></label>
              <label htmlFor="lab-rotation">Rotação <output htmlFor="lab-rotation">{rotation}°</output><input id="lab-rotation" type="range" min="0" max="360" value={rotation} onChange={event=>setRotation(Number(event.target.value))}/></label>
              <button className="button" type="button" onClick={()=>{setRadius(42);setGlow(55);setRotation(18);}}>Restaurar parâmetros</button>
              <pre><code>{`const visual = {\n  radius: ${radius},\n  glow: ${glow},\n  rotation: ${rotation}\n};`}</code></pre>
            </div>
          </div>
        </div>
      </section>
      <section className="section journey-section journey-section--compact">
        <div className="container journey-grid">
          <article className="journey-card"><span className="eyebrow">02 / Modelos 3D</span><h2>Visualizador interativo</h2><p>Os modelos publicados podem ser explorados na biblioteca 3D, com controles de visualização e arquivos GLB.</p><div className="tag-row"><span>Three.js</span><span>Blender</span><span>GLB</span></div><Link className="button" to="/biblioteca-3d">Abrir biblioteca 3D ↗</Link></article>
          <article className="journey-card"><span className="eyebrow">03 / Desenvolvimento</span><h2>Código em contexto</h2><p>Projetos de software, protótipos e demonstrações com explicação do objetivo e do funcionamento.</p><Link className="button button--solid" to="/work/code">Explorar projetos de código ↗</Link></article>
        </div>
      </section>
    </>
  );
}
