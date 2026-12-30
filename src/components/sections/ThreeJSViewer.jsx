import { useEffect, useId, useRef, useState } from "react";
import { createThreeScene } from "./threeViewerEngine.js";

export default function ThreeJSViewer({ modelUrl = null, modelTitle = "Modelo 3D", compact = false, autoStart = false, onReady }) {
  const stage = useRef(null), layout = useRef(null), engine = useRef(null);
  const keyboardHelpId = useId();
  const onReadyRef = useRef(onReady);
  useEffect(() => { onReadyRef.current = onReady; }, [onReady]);
  const [active, setActive] = useState(autoStart), [retry, setRetry] = useState(0), [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("Carregando modelo interativo…");
  const [stats, setStats] = useState({ meshes: 0, vertices: 0, triangles: 0, materials: 0, dimensions: "—" });
  const [inspection, setInspection] = useState(null);
  const [animations, setAnimations] = useState([]), [selectedAnimation, setSelectedAnimation] = useState("0"), [animationPlaying, setAnimationPlaying] = useState(false);
  const [benchmarking, setBenchmarking] = useState(false), [performanceSnapshot, setPerformanceSnapshot] = useState(null);
  const [wireframe, setWireframe] = useState(false), [grid, setGrid] = useState(false), [studio, setStudio] = useState(true), [fullscreen, setFullscreen] = useState(false), [zoom, setZoom] = useState(5), [distanceLimits, setDistanceLimits] = useState({ min: 1.5, max: 18 });

  useEffect(() => {
    if (!active || !stage.current) return undefined;
    let cancelled = false, instance;
    setStatus("loading");
    createThreeScene(stage.current, modelUrl, () => { if (!cancelled) { setStatus("error"); setMessage("O contexto gráfico foi perdido. Tente recarregar a visualização."); } }).then((result) => {
      if (cancelled) { result.destroy(); return; }
      instance = result; engine.current = result;
      result.renderer?.domElement?.setAttribute("aria-label", `Modelo 3D interativo: ${modelTitle}. Use as setas para orbitar, mais e menos para zoom e Home para reenquadrar.`);
      result.renderer?.domElement?.setAttribute("aria-describedby", keyboardHelpId);
      result.renderer?.domElement?.setAttribute("tabindex", "0");
      setStats(result.stats); setInspection(result.inspection ?? null); setAnimations(result.animations ?? []); setSelectedAnimation("0"); setAnimationPlaying(false); setDistanceLimits({ min: result.controls.minDistance, max: result.controls.maxDistance });
      setZoom(Number(result.controls.getDistance().toFixed(1)));
      setStatus("ready"); setMessage("Pronto. Arraste para orbitar; use scroll ou pinça para zoom.");
      onReadyRef.current?.(result);
    }).catch((error) => {
      if (!cancelled) { setStatus("error"); setMessage("Falha ao iniciar 3D: " + (error?.message || "WebGL indisponível.")); }
    });
    return () => { cancelled = true; instance?.destroy(); if (engine.current === instance) engine.current = null; };
  }, [active, modelUrl, retry, modelTitle, keyboardHelpId]);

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
    const sync = () => {
      const isFullscreen = document.fullscreenElement === layout.current;
      setFullscreen(isFullscreen);
      document.body.classList.toggle("is-3d-fullscreen", isFullscreen);
    };
    document.addEventListener("fullscreenchange", sync);
    sync();
    return () => {
      document.removeEventListener("fullscreenchange", sync);
      document.body.classList.remove("is-3d-fullscreen");
    };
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
  async function measurePerformance() {
    if (!engine.current?.runBenchmark) return;
    setBenchmarking(true);
    setPerformanceSnapshot(null);
    setMessage("Executando benchmark de renderização por 2 segundos…");
    try {
      const result = await engine.current.runBenchmark(2000);
      if (result.cancelled) {
        setMessage("Medição cancelada porque a cena saiu da área visível ou foi encerrada.");
        return;
      }
      setPerformanceSnapshot(result);
      setMessage("Benchmark concluído. Os valores refletem esta cena, este navegador e este dispositivo.");
    } catch (error) {
      setMessage(error.message || "Não foi possível medir o desempenho.");
    } finally {
      setBenchmarking(false);
    }
  }

  return <section className={"threejs-viewer" + (compact ? " threejs-viewer--embedded" : " section")}>
    <div className={compact ? "threejs-viewer__container" : "container"}>
      {!compact && <header className="section-head"><span className="eyebrow">3D INTERATIVO / THREE.JS</span><div><h2 className="section-title">Explore o modelo.</h2><p className="section-copy">Arraste para girar, use a roda ou pinça para aproximar e afaste para explorar.</p></div></header>}
      <div className="threejs-viewer__layout" ref={layout}>
        <div className="threejs-viewer__stage" ref={stage} role="region" aria-label={`Cena 3D interativa: ${modelTitle}`} data-renderer="three.js" aria-busy={status === "loading"}>
          {!active && <div className="threejs-viewer__locked" data-testid="threejs-locked-preview">
            <div className="threejs-viewer__locked-content">
              <span className="eyebrow">THREE.JS / INTERACTIVE VIEW</span>
              <span className="threejs-viewer__locked-mark" aria-hidden="true">3D</span>
              <strong>{modelTitle}</strong>
              <p>Visualização interativa desativada. Ative quando quiser explorar o modelo em 3D.</p>
              <button className="button button--solid" type="button" onClick={() => { setActive(true); setStatus("loading"); setMessage("Inicializando Three.js…"); }}>
                Ativar visualizador 3D <span aria-hidden="true">↗</span>
              </button>
            </div>
          </div>}
          {active && status !== "ready" && <div className="threejs-viewer__status" role="status"><span className="eyebrow">{status === "error" ? "ERRO 3D" : active ? "CARREGANDO" : "THREE.JS / WEBGL"}</span><strong>{modelUrl ? modelTitle : "Cubo de demonstração"}</strong><p>{message}</p>{status === "error" ? <button className="button button--solid" onClick={() => { setActive(true); setRetry((v) => v + 1); setStatus("loading"); setMessage("Inicializando Three.js…"); }}>Tentar novamente</button> : null}</div>}
          {status === "ready" && <span className="threejs-viewer__control-hint">ORBITAR · ZOOM · PAN</span>}
        </div>
        <aside className="threejs-viewer__controls">
          <span className="eyebrow">CONTROLES DO MODELO</span>
          <p id={keyboardHelpId} className="threejs-viewer__keyboard-help">Teclado: foco no modelo e use as setas para orbitar, + e − para zoom e Home para reenquadrar. Também é possível arrastar e usar scroll ou pinça.</p><strong>{modelUrl ? `Modelo interativo · ${modelTitle}` : "Demonstração"}</strong>
          {status === "ready" ? <>
            <label htmlFor="threejs-zoom">Distância da câmera · {zoom.toFixed(1)}</label><input id="threejs-zoom" type="range" min={distanceLimits.min} max={distanceLimits.max} step=".1" value={zoom} onChange={(e) => setDistance(e.target.value)} />
            <div className="threejs-viewer__toggle-row"><button className="button button--secondary" aria-pressed={wireframe} onClick={() => setWireframe((v) => !v)}>Wireframe</button><button className="button button--secondary" aria-pressed={grid} onClick={() => setGrid((v) => !v)}>Grade</button><button className="button button--secondary" aria-pressed={studio} onClick={() => setStudio((v) => !v)}>Iluminação</button></div>
            <details className="threejs-viewer__inspector"><summary>Informações técnicas do modelo</summary><span className="eyebrow">GEOMETRIA / STATS</span><dl><div><dt>Malhas</dt><dd>{stats.meshes}</dd></div><div><dt>Vértices</dt><dd>{stats.vertices.toLocaleString("pt-BR")}</dd></div><div><dt>Triângulos</dt><dd>{stats.triangles.toLocaleString("pt-BR")}</dd></div><div><dt>Materiais</dt><dd>{stats.materials}</dd></div><div className="threejs-viewer__inspector-dimensions"><dt>Dimensões</dt><dd>{stats.dimensions}</dd></div></dl></details>
            {inspection && <>
              <details className="threejs-viewer__inspector">
                <summary>Hierarquia da cena <span>{inspection.nodeCount} nós</span></summary>
                <ol className="threejs-viewer__hierarchy">
                  {inspection.hierarchy.map((node, index) => <li key={`${node.name}-${index}`} style={{ paddingLeft: `${Math.min(node.depth, 8) * 12}px` }}>
                    <span>{node.name}</span><small>{node.type}{node.visible ? "" : " · oculto"}</small>
                  </li>)}
                </ol>
                {inspection.hierarchyTruncated && <p className="threejs-viewer__note">Exibindo os primeiros 100 nós para manter o painel leve.</p>}
              </details>
              <details className="threejs-viewer__inspector">
                <summary>Materiais PBR <span>{inspection.materials.length}</span></summary>
                {inspection.materials.length ? <ul className="threejs-viewer__material-list">
                  {inspection.materials.map((material, index) => <li key={`${material.name}-${index}`}>
                    <strong>{material.name}</strong><small>{material.type}</small>
                    <span>Metalness: {material.metalness === null ? "—" : material.metalness.toFixed(2)} · Roughness: {material.roughness === null ? "—" : material.roughness.toFixed(2)}</span>
                    <span>Opacidade: {material.opacity === null ? "—" : material.opacity.toFixed(2)} · {material.transparent ? "Transparente" : "Opaco"}</span>
                    {material.color && <span>Cor base: {material.color}</span>}
                  </li>)}
                </ul> : <p className="threejs-viewer__note">Nenhum material foi identificado.</p>}
              </details>
              <details className="threejs-viewer__inspector">
                <summary>Texturas <span>{inspection.textures.length}</span></summary>
                {inspection.textures.length ? <ul className="threejs-viewer__material-list">
                  {inspection.textures.map((texture, index) => <li key={`${texture.name}-${index}`}>
                    <strong>{texture.name}</strong><small>Slot: {texture.slot}</small>
                    <span>{texture.width && texture.height ? `${texture.width} × ${texture.height} px` : "Dimensões não disponíveis"}</span>
                  </li>)}
                </ul> : <p className="threejs-viewer__note">Nenhuma textura foi identificada nas propriedades padrão dos materiais.</p>}
              </details>
            </>}
            <details className="threejs-viewer__inspector">
              <summary>Performance Lab <span>BENCHMARK</span></summary>
              <p className="threejs-viewer__note">Medição opt-in de 2 segundos. FPS é a taxa de submissão de quadros via requestAnimationFrame; tempo é a duração média da chamada JavaScript de render, não uma medição isolada de GPU.</p>
              <button className="button button--secondary" onClick={measurePerformance} disabled={benchmarking || animationPlaying}>
                {benchmarking ? "Medindo…" : "Medir desempenho · 2 s"}
              </button>
              {performanceSnapshot && <dl className="threejs-viewer__performance-grid">
                <div><dt>FPS de submissão</dt><dd>{performanceSnapshot.fps.toFixed(1)}</dd></div>
                <div><dt>Chamada render (CPU)</dt><dd>{performanceSnapshot.averageFrameSubmissionMs.toFixed(2)} ms</dd></div>
                <div><dt>Draw calls</dt><dd>{performanceSnapshot.drawCalls}</dd></div>
                <div><dt>Triângulos</dt><dd>{performanceSnapshot.triangles.toLocaleString("pt-BR")}</dd></div>
                <div><dt>Geometrias</dt><dd>{performanceSnapshot.geometries}</dd></div>
                <div><dt>Texturas</dt><dd>{performanceSnapshot.textures}</dd></div>
                <div><dt>Programas</dt><dd>{performanceSnapshot.programs}</dd></div>
              </dl>}
            </details>
            {animations.length > 0 && <div className="threejs-viewer__animation-controls"><span className="eyebrow">ANIMAÇÕES DO MODELO</span><label htmlFor="threejs-animation">Peça / movimento</label><select id="threejs-animation" value={selectedAnimation} onChange={(event) => { stopSelectedAnimation(); setSelectedAnimation(event.target.value); }}>{animations.map((animation) => <option key={animation.index} value={String(animation.index)}>{animation.name}</option>)}</select><div className="threejs-viewer__toggle-row"><button className="button button--secondary" onClick={playSelectedAnimation} disabled={animationPlaying}>Reproduzir</button><button className="button button--secondary" onClick={stopSelectedAnimation} disabled={!animationPlaying}>Parar</button></div></div>}
          <button className="button button--secondary" onClick={reset}>Reenquadrar</button><button className="button button--secondary" onClick={full}>{fullscreen ? "Sair da tela cheia" : "Tela cheia"}</button>
          </> : <p className="threejs-viewer__note">Arraste para orbitar · scroll/pinça para zoom.</p>}
          <small className="threejs-viewer__note">Three.js · GLTFLoader · OrbitControls</small>
        </aside>
      </div>
    </div>
  </section>;
}
