import { useEffect, useRef, useState } from "react";
import { createThreeScene } from "./threeViewerEngine.js";

export default function ThreeJSViewer({ modelUrl = null, compact = false }) {
  const stage = useRef(null), layout = useRef(null), engine = useRef(null);
  const [active, setActive] = useState(false), [retry, setRetry] = useState(0), [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("Ative para carregar a cena 3D.");
  const [stats, setStats] = useState({ meshes: 0, vertices: 0, triangles: 0, materials: 0, dimensions: "—" });
  const [animations, setAnimations] = useState([]), [selectedAnimation, setSelectedAnimation] = useState("0"), [animationPlaying, setAnimationPlaying] = useState(false);
  const [wireframe, setWireframe] = useState(false), [grid, setGrid] = useState(true), [studio, setStudio] = useState(true), [fullscreen, setFullscreen] = useState(false), [zoom, setZoom] = useState(5), [distanceLimits, setDistanceLimits] = useState({ min: 1.5, max: 18 });

  useEffect(() => {
    if (!active || !stage.current) return undefined;
    let cancelled = false, instance;
    setStatus("loading");
    createThreeScene(stage.current, modelUrl, () => { if (!cancelled) { setStatus('error'); setMessage('O contexto gráfico foi perdido. Desative e reative a visualização para tentar recuperar.'); } }).then((result) => {
      if (cancelled) { result.destroy(); return; }
      instance = result; engine.current = result; setStats(result.stats); setAnimations(result.animations ?? []); setSelectedAnimation("0"); setAnimationPlaying(false); setDistanceLimits({ min: result.controls.minDistance, max: result.controls.maxDistance });
      setZoom(Number(result.controls.getDistance().toFixed(1)));
      setStatus("ready"); setMessage("Pronto. Arraste para orbitar; use scroll ou pinça para zoom.");
    }).catch((error) => {
      if (!cancelled) { setStatus("error"); setMessage("Falha ao iniciar 3D: " + (error?.message || "WebGL indisponível.")); }
    });
    return () => { cancelled = true; instance?.destroy(); if (engine.current === instance) engine.current = null; };
  }, [active, modelUrl, retry]);

  useEffect(() => {
    const e = engine.current; if (!e) return;
    e.root.traverse((node) => {
      if (!node.isMesh) return;
      (Array.isArray(node.material) ? node.material : [node.material]).filter(Boolean).forEach((m) => { if ("wireframe" in m) m.wireframe = wireframe; });
    });
    e.render();
  }, [wireframe, active]);
  useEffect(() => { if (engine.current) { engine.current.grid.visible = grid; engine.current.render(); } }, [grid, active]);
  useEffect(() => {
    const e = engine.current; if (!e) return;
    e.lights[0].intensity = studio ? 1.9 : 1.1;
    e.lights[1].intensity = studio ? 2.8 : 1.5;
    e.lights[2].intensity = studio ? 1.2 : 0.4;
    e.render();
  }, [studio, active]);
  useEffect(() => {
    const sync = () => setFullscreen(document.fullscreenElement === layout.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  async function full() {
    try { if (document.fullscreenElement === layout.current) await document.exitFullscreen(); else if (!document.fullscreenElement) await layout.current?.requestFullscreen?.(); }
    catch { setMessage("Tela cheia indisponível."); }
  }
  function reset() {
    const e = engine.current; if (!e) return;
    e.controls.reset(); e.controls.update(); setZoom(Number(e.controls.getDistance().toFixed(1))); e.render();
  }
  function playSelectedAnimation() {
    if (engine.current?.playAnimation?.(Number(selectedAnimation))) setAnimationPlaying(true);
  }
  function stopSelectedAnimation() {
    engine.current?.stopAnimations?.();
    setAnimationPlaying(false);
  }
  function setDistance(value) {
    const e = engine.current; if (!e) return;
    const direction = e.camera.position.clone().sub(e.controls.target).normalize();
    const distance = e.THREE.MathUtils.clamp(Number(value), e.controls.minDistance, e.controls.maxDistance);
    e.camera.position.copy(e.controls.target).addScaledVector(direction, distance);
    e.controls.update(); setZoom(Number(e.controls.getDistance().toFixed(1))); e.render();
  }

  async function deactivate() {
    try { if (document.fullscreenElement === layout.current) await document.exitFullscreen(); } catch { /* browser may already have exited */ }
    setFullscreen(false); setActive(false); setStatus("idle"); setMessage("Ative para carregar a cena 3D.");
  }

  return <section className={"threejs-viewer" + (compact ? " threejs-viewer--embedded" : " section")}>
    <div className={compact ? "threejs-viewer__container" : "container"}>
      {!compact && <header className="section-head"><span className="eyebrow">03 / THREE.JS LAB</span><div><h2 className="section-title">Um estudo 3D que você pode explorar de verdade.</h2><p className="section-copy">Visualização baseada nos módulos oficiais do Three.js, com câmera orbital e inspeção geométrica.</p></div></header>}
      <div className="threejs-viewer__layout" ref={layout}>
        <div className="threejs-viewer__stage" ref={stage} role="region" aria-label="Cena 3D interativa" data-renderer="three.js" aria-busy={status === "loading"}>
          {status !== "ready" && <div className="threejs-viewer__status" role="status"><span className="eyebrow">{status === "error" ? "ERRO 3D" : active ? "CARREGANDO" : "THREE.JS / WEBGL"}</span><strong>{modelUrl ? "Modelo GLB" : "Cubo de demonstração"}</strong><p>{message}</p>{!active || status === "error" ? <button className="button button--solid" onClick={() => { setActive(true); setRetry((v) => v + 1); setStatus("loading"); setMessage("Inicializando Three.js…"); }}> {status === "error" ? "Tentar novamente" : "Ativar visualização 3D"}</button> : null}</div>}
          {status === "ready" && <span className="threejs-viewer__hint">ORBITAR · ZOOM · PAN</span>}
        </div>
        <aside className="threejs-viewer__controls">
          <span className="eyebrow">VIEWPORT / INSPECTOR</span><strong>{modelUrl ? "Modelo GLB" : "Cubo de demonstração"}</strong><p>{message}</p>
          {status === "ready" ? <>
            <label htmlFor="threejs-zoom">Distância da câmera · {zoom.toFixed(1)}</label><input id="threejs-zoom" type="range" min={distanceLimits.min} max={distanceLimits.max} step=".1" value={zoom} onChange={(e) => setDistance(e.target.value)} />
            <div className="threejs-viewer__toggle-row"><button className="button button--secondary" aria-pressed={wireframe} onClick={() => setWireframe((v) => !v)}>Wireframe</button><button className="button button--secondary" aria-pressed={grid} onClick={() => setGrid((v) => !v)}>Grade</button><button className="button button--secondary" aria-pressed={studio} onClick={() => setStudio((v) => !v)}>Iluminação</button></div>
            <div className="threejs-viewer__inspector"><span className="eyebrow">GEOMETRIA / STATS</span><dl><div><dt>Malhas</dt><dd>{stats.meshes}</dd></div><div><dt>Vértices</dt><dd>{stats.vertices.toLocaleString("pt-BR")}</dd></div><div><dt>Triângulos</dt><dd>{stats.triangles.toLocaleString("pt-BR")}</dd></div><div><dt>Materiais</dt><dd>{stats.materials}</dd></div><div className="threejs-viewer__inspector-dimensions"><dt>Dimensões</dt><dd>{stats.dimensions}</dd></div></dl></div>
            {animations.length > 0 && <div className="threejs-viewer__animation-controls"><span className="eyebrow">ANIMAÇÕES DO MODELO</span><label htmlFor="threejs-animation">Peça / movimento</label><select id="threejs-animation" value={selectedAnimation} onChange={(event) => { stopSelectedAnimation(); setSelectedAnimation(event.target.value); }}>{animations.map((animation) => <option key={animation.index} value={String(animation.index)}>{animation.name}</option>)}</select><div className="threejs-viewer__toggle-row"><button className="button button--secondary" onClick={playSelectedAnimation} disabled={animationPlaying}>Reproduzir</button><button className="button button--secondary" onClick={stopSelectedAnimation} disabled={!animationPlaying}>Parar</button></div></div>}
          <button className="button button--secondary" onClick={reset}>Reenquadrar</button><button className="button button--secondary" onClick={full}>{fullscreen ? "Sair da tela cheia" : "Tela cheia"}</button><button className="button" onClick={deactivate}>Desativar 3D</button>
          </> : <p className="threejs-viewer__note">Controles: órbita, zoom, pan, wireframe, grade e iluminação de estúdio.</p>}
          <small className="threejs-viewer__note">Three.js · GLTFLoader · OrbitControls</small>
        </aside>
      </div>
    </div>
  </section>;
}