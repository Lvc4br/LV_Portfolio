import { useRef, useState } from "react";

export default function Interactive3DStage() {
  const [rotation, setRotation] = useState({ x: -22, y: 32 });
  const [zoom, setZoom] = useState(1);
  const drag = useRef(null);

  function startDrag(event) {
    drag.current = { x: event.clientX, y: event.clientY, rotation };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    if (!drag.current) return;
    const dx = event.clientX - drag.current.x;
    const dy = event.clientY - drag.current.y;
    setRotation({
      x: Math.max(-70, Math.min(70, drag.current.rotation.x - dy * 0.55)),
      y: drag.current.rotation.y + dx * 0.65,
    });
  }

  function handleStageKeyDown(event) {
    const step = event.shiftKey ? 12 : 5;
    if (event.key === "ArrowLeft") { event.preventDefault(); setRotation((current) => ({ ...current, y: current.y - step })); }
    if (event.key === "ArrowRight") { event.preventDefault(); setRotation((current) => ({ ...current, y: current.y + step })); }
    if (event.key === "ArrowUp") { event.preventDefault(); setRotation((current) => ({ ...current, x: Math.max(-70, current.x - step) })); }
    if (event.key === "ArrowDown") { event.preventDefault(); setRotation((current) => ({ ...current, x: Math.min(70, current.x + step) })); }
  }

  return (
    <section className="interactive-3d section" aria-labelledby="interactive-3d-title">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">03 / ESTUDO INTERATIVO</span>
          <div>
            <h2 className="section-title" id="interactive-3d-title">Um novo ângulo muda tudo.</h2>
            <p className="section-copy">Explore esta composição 3D leve em tempo real. Arraste para girar e use o controle para alterar a escala.</p>
          </div>
        </div>
        <div className="interactive-3d__layout">
          <div
            className="interactive-3d__stage"
            role="group"
            tabIndex={0}
            aria-label="Cubo abstrato tridimensional interativo. Arraste para girar ou selecione esta área e use as setas do teclado. Segure Shift para movimentos maiores."
            onKeyDown={handleStageKeyDown}
            onPointerDown={startDrag}
            onPointerMove={moveDrag}
            onPointerUp={() => { drag.current = null; }}
            onPointerCancel={() => { drag.current = null; }}
          >
            <div className="interactive-3d__floor" />
            <div className="interactive-3d__object" style={{ transform: `translate(-50%, -50%) scale(${zoom}) rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)` }}>
              <div className="interactive-3d__face face-front">LT<span>.</span></div>
              <div className="interactive-3d__face face-back" />
              <div className="interactive-3d__face face-right" />
              <div className="interactive-3d__face face-left" />
              <div className="interactive-3d__face face-top" />
              <div className="interactive-3d__face face-bottom" />
            </div>
            <span className="interactive-3d__hint">ARRASTE OU USE AS SETAS PARA GIRAR</span>
          </div>
          <div className="interactive-3d__controls">
            <span className="eyebrow">CONTROLES DO OBJETO</span>
            <label htmlFor="object-scale">Escala <strong>{zoom.toFixed(1)}×</strong></label>
            <input id="object-scale" type="range" min="0.65" max="1.35" step="0.05" value={zoom} onChange={(event) => setZoom(Number(event.target.value))} />
            <button className="button" type="button" onClick={() => { setRotation({ x: -22, y: 32 }); setZoom(1); }}>Redefinir visualização ↺</button>
            <p>Protótipo: transformações 3D em CSS. Um visualizador dedicado em Three.js poderá ser integrado quando os arquivos GLB/glTF finais estiverem disponíveis.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
