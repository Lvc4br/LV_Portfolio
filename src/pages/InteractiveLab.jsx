import { useState } from "react";
import { Link } from "react-router-dom";
import MaterialLabPreview from "../components/sections/MaterialLabPreview.jsx";
import ProceduralGeometryPreview, { PROCEDURAL_TORUS_DEFAULTS } from "../components/sections/ProceduralGeometryPreview.jsx";

const DEFAULT_MATERIAL = {
  roughness: 0.28,
  metalness: 0.72,
  clearcoat: 0.65,
  emissiveIntensity: 0.25,
};

export default function InteractiveLab() {
  const [material, setMaterial] = useState(DEFAULT_MATERIAL);
  const [geometry, setGeometry] = useState(PROCEDURAL_TORUS_DEFAULTS);
  const updateMaterial = (key) => (event) => {
    setMaterial((current) => ({ ...current, [key]: Number(event.target.value) }));
  };
  const updateGeometry = (key) => (event) => {
    setGeometry((current) => ({ ...current, [key]: Number(event.target.value) }));
  };

  const geometryCode = `const geometry = createParametricTorusGeometry({
  radialSegments: ${geometry.radialSegments},
  tubeSegments: ${geometry.tubeSegments},
  waveAmplitude: ${geometry.waveAmplitude.toFixed(2)},
  twist: ${geometry.twist.toFixed(2)}
});`;

  const code = `const material = new THREE.MeshPhysicalMaterial({
  color: "#9eafc2",
  roughness: ${material.roughness.toFixed(2)},
  metalness: ${material.metalness.toFixed(2)},
  clearcoat: ${material.clearcoat.toFixed(2)},
  emissive: "#233d5c",
  emissiveIntensity: ${material.emissiveIntensity.toFixed(2)}
});`;

  return (
    <>
      <section className="section journey-hero">
        <div className="container">
          <p className="eyebrow">Laboratório interativo / Material & Shader</p>
          <h1 className="section-title">Teste.<br />Explore. Modifique.</h1>
          <p className="section-copy">Ajuste propriedades reais de um material físico do Three.js e observe a esfera 3D responder em tempo real. A prévia usa iluminação de estúdio criada na própria cena.</p>
        </div>
      </section>
      <section className="section journey-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">01 / Laboratório de Materiais</span>
            <div>
              <h2 className="section-title">Superfície e resposta à luz.</h2>
              <p className="section-copy">Rugosidade, metalness, verniz e emissão atualizam a instância de THREE.MeshPhysicalMaterial.</p>
            </div>
          </div>
          <div className="playground">
            <MaterialLabPreview {...material} />
            <div className="playground__controls">
              <label htmlFor="lab-roughness">
                Rugosidade <output htmlFor="lab-roughness">{Math.round(material.roughness * 100)}%</output>
                <input id="lab-roughness" type="range" min="0" max="1" step="0.01" value={material.roughness} onChange={updateMaterial("roughness")} />
              </label>
              <label htmlFor="lab-metalness">
                Metalness <output htmlFor="lab-metalness">{Math.round(material.metalness * 100)}%</output>
                <input id="lab-metalness" type="range" min="0" max="1" step="0.01" value={material.metalness} onChange={updateMaterial("metalness")} />
              </label>
              <label htmlFor="lab-clearcoat">
                Verniz (clearcoat) <output htmlFor="lab-clearcoat">{Math.round(material.clearcoat * 100)}%</output>
                <input id="lab-clearcoat" type="range" min="0" max="1" step="0.01" value={material.clearcoat} onChange={updateMaterial("clearcoat")} />
              </label>
              <label htmlFor="lab-emissive">
                Intensidade emissiva <output htmlFor="lab-emissive">{material.emissiveIntensity.toFixed(2)}</output>
                <input id="lab-emissive" type="range" min="0" max="2" step="0.01" value={material.emissiveIntensity} onChange={updateMaterial("emissiveIntensity")} />
              </label>
              <button className="button" type="button" onClick={() => setMaterial(DEFAULT_MATERIAL)}>Restaurar parâmetros</button>
              <pre aria-label="Código do material atualizado"><code>{code}</code></pre>
            </div>
          </div>
        </div>
      </section>
      <section className="section journey-section">
        <div className="container">
          <div className="section-head">
            <span className="eyebrow">02 / Geometria Procedural</span>
            <div>
              <h2 className="section-title">Forma construída por parâmetros.</h2>
              <p className="section-copy">Gere uma malha toroidal deformada com THREE.BufferGeometry. Os limites dos segmentos protegem o custo da atualização em tempo real.</p>
            </div>
          </div>
          <div className="playground">
            <ProceduralGeometryPreview {...geometry} />
            <div className="playground__controls">
              <label htmlFor="geometry-radial">
                Segmentos radiais <output htmlFor="geometry-radial">{geometry.radialSegments}</output>
                <input id="geometry-radial" type="range" min="16" max="128" step="8" value={geometry.radialSegments} onChange={updateGeometry("radialSegments")} />
              </label>
              <label htmlFor="geometry-tube">
                Segmentos do tubo <output htmlFor="geometry-tube">{geometry.tubeSegments}</output>
                <input id="geometry-tube" type="range" min="8" max="64" step="4" value={geometry.tubeSegments} onChange={updateGeometry("tubeSegments")} />
              </label>
              <label htmlFor="geometry-wave">
                Amplitude da onda <output htmlFor="geometry-wave">{geometry.waveAmplitude.toFixed(2)}</output>
                <input id="geometry-wave" type="range" min="0" max="0.5" step="0.01" value={geometry.waveAmplitude} onChange={updateGeometry("waveAmplitude")} />
              </label>
              <label htmlFor="geometry-twist">
                Torção <output htmlFor="geometry-twist">{geometry.twist.toFixed(2)}</output>
                <input id="geometry-twist" type="range" min="-2" max="2" step="0.05" value={geometry.twist} onChange={updateGeometry("twist")} />
              </label>
              <button className="button" type="button" onClick={() => setGeometry(PROCEDURAL_TORUS_DEFAULTS)}>Restaurar geometria</button>
              <pre aria-label="Código da geometria atualizado"><code>{geometryCode}</code></pre>
            </div>
          </div>
        </div>
      </section>
      <section className="section journey-section journey-section--compact">
        <div className="container journey-grid">
          <article className="journey-card">
            <span className="eyebrow">03 / Modelos 3D</span>
            <h2>Visualizador interativo</h2>
            <p>Os modelos publicados podem ser explorados na biblioteca 3D, com controles de visualização e arquivos GLB.</p>
            <div className="tag-row"><span>Three.js</span><span>Blender</span><span>GLB</span></div>
            <Link className="button" to="/biblioteca-3d">Abrir biblioteca 3D ↗</Link>
          </article>
          <article className="journey-card">
            <span className="eyebrow">04 / Desenvolvimento</span>
            <h2>Código em contexto</h2>
            <p>Projetos de software, protótipos e demonstrações com explicação do objetivo e do funcionamento.</p>
            <Link className="button button--solid" to="/work/code">Explorar projetos de código ↗</Link>
          </article>
        </div>
      </section>
    </>
  );
}
