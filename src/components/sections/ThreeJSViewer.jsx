import { useEffect, useRef, useState } from "react";
import { disposeSceneResources } from "./threeSceneResources.js";

export default function ThreeJSViewer({ modelUrl = null, compact = false }) {
  const mountRef = useRef(null);
  const experienceRef = useRef(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activated, setActivated] = useState(false);
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("A visualização 3D só será inicializada quando você solicitar.");
  const [zoom, setZoom] = useState(5.2);
  const [wireframe, setWireframe] = useState(false);
  const [sceneInfo, setSceneInfo] = useState(null);
  const objectRef = useRef(null);
  const viewRef = useRef({ rotationX: -0.22, rotationY: 0.42, zoom: 5.2 });
  const renderRequestRef = useRef(null);

  useEffect(() => {
    if (!activated) return undefined;

    let disposed = false;
    let renderer;
    let resizeObserver;
    let visibilityObserver;
    let scene;
    let camera;
    let object;
    let animationFrame = null;
    let pageVisible = !document.hidden;
    let inViewport = true;
    let handleVisibilityChange;
    let handleContextLost;
    let themeObserver;
    let floor;
    let rimLight;
    let baseMaterial;
    let accentMaterial;
    let accentCoreMaterial;
    let objectMaterial;

    const requestRender = () => {
      if (disposed || !renderer || !inViewport || !pageVisible || animationFrame !== null) return;
      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = null;
        if (disposed || !renderer || !scene || !camera || !object) return;
        object.rotation.x = viewRef.current.rotationX;
        object.rotation.y = viewRef.current.rotationY;
        camera.position.z = viewRef.current.zoom;
        try {
          renderer.render(scene, camera);
        } catch (error) {
          setStatus("error");
          setMessage("A renderização 3D foi interrompida: " + (error?.message || "erro gráfico inesperado"));
          if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
          animationFrame = null;
        }
      });
    };

    const syncSceneTheme = () => {
      if (!scene || !floor || !rimLight) return;
      const styles = getComputedStyle(document.documentElement);
      const read = (name, fallback) => styles.getPropertyValue(name).trim() || fallback;
      const background = read("--viewer-bg", "#17191C");
      scene.background.set(background);
      scene.fog.color.set(read("--viewer-fog", background));
      floor.material.color.set(read("--viewer-floor", "#25292E"));
      rimLight.color.set(read("--viewer-rim", "#DCE2E8"));
      baseMaterial?.color.set(read("--viewer-floor", "#25292E"));
      accentMaterial?.color.set(read("--viewer-accent", "#C5CCD3"));
      accentCoreMaterial?.color.set(read("--viewer-accent", "#C5CCD3"));
      accentCoreMaterial?.emissive.set(read("--viewer-emissive", "#383F47"));
      objectMaterial?.color.set(read("--viewer-metal", "#C4CBD2"));
      requestRender();
    };

    async function initialize() {
      try {
        const THREE = await import("three");
        if (disposed || !mountRef.current) return;

        const width = Math.max(1, mountRef.current.clientWidth || 640);
        const height = Math.max(1, mountRef.current.clientHeight || 440);
        scene = new THREE.Scene();
        const initialStyles = getComputedStyle(document.documentElement);
        const initialBackground = initialStyles.getPropertyValue("--viewer-bg").trim() || "#17191C";
        scene.background = new THREE.Color(initialBackground);
        scene.fog = new THREE.Fog(initialBackground, 8, 18);

        camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
        camera.position.set(0, 0.4, viewRef.current.zoom);

        renderer = new THREE.WebGLRenderer({
          antialias: false,
          alpha: false,
          powerPreference: "default",
          // Do not reject WebGL merely because the browser reports a performance caveat.
          // The viewer is intentionally lightweight and can run on integrated GPUs.
          failIfMajorPerformanceCaveat: false,
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.05;
        renderer.domElement.setAttribute("aria-label", "Objeto 3D interativo em Three.js. Arraste para girar e use os controles para aproximar.");
        renderer.domElement.className = "threejs-viewer__canvas";
        // Preserve React-owned status and hint nodes; replacing children here
        // makes React reconcile DOM nodes that Three.js has already detached.
        mountRef.current.appendChild(renderer.domElement);

        handleContextLost = (event) => {
          event.preventDefault();
          if (disposed) return;
          setStatus("error");
          setMessage("O navegador interrompeu a sessão gráfica 3D. A página continua disponível; recarregue para tentar novamente.");
          if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
          animationFrame = null;
        };
        renderer.domElement.addEventListener("webglcontextlost", handleContextLost, false);

        scene.add(new THREE.HemisphereLight(0xf1f3f5, 0x34383e, 1.35));
        const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
        keyLight.position.set(4, 5, 6);
        scene.add(keyLight);
        rimLight = new THREE.PointLight(0xdce2e8, 7, 12);
        rimLight.position.set(-4, 1.5, -2);
        scene.add(rimLight);

        floor = new THREE.Mesh(
          new THREE.CircleGeometry(5.5, 32),
          new THREE.MeshStandardMaterial({ color: initialStyles.getPropertyValue("--viewer-floor").trim() || "#25292E", roughness: 0.95, metalness: 0.02 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -1.7;
        scene.add(floor);

        object = new THREE.Group();
        objectRef.current = object;
        scene.add(object);

        if (modelUrl) {
          const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
          const loader = new GLTFLoader();
          const gltf = await new Promise((resolve, reject) => loader.load(modelUrl, resolve, undefined, reject));
          if (disposed) {
            disposeSceneResources(gltf.scene);
            return;
          }
          const model = gltf.scene;
          const bounds = new THREE.Box3().setFromObject(model);
          const size = bounds.getSize(new THREE.Vector3());
          const center = bounds.getCenter(new THREE.Vector3());
          model.position.sub(center);
          const maxDimension = Math.max(size.x, size.y, size.z) || 1;
          model.scale.setScalar(2.4 / maxDimension);
          object.add(model);
          floor.position.y = new THREE.Box3().setFromObject(model).min.y - 0.035;
          setMessage("Modelo GLB/glTF carregado. Arraste para explorá-lo.");
        } else {
          const readInitial = (name, fallback) => initialStyles.getPropertyValue(name).trim() || fallback;
          baseMaterial = new THREE.MeshStandardMaterial({
            color: readInitial("--viewer-floor", "#25292E"),
            metalness: 0.48,
            roughness: 0.46,
          });
          objectMaterial = new THREE.MeshStandardMaterial({
            color: readInitial("--viewer-metal", "#C4CBD2"),
            metalness: 0.78,
            roughness: 0.27,
          });
          accentMaterial = new THREE.MeshStandardMaterial({
            color: readInitial("--viewer-accent", "#C5CCD3"),
            metalness: 0.88,
            roughness: 0.2,
          });
          accentCoreMaterial = new THREE.MeshStandardMaterial({
            color: readInitial("--viewer-accent", "#C5CCD3"),
            emissive: readInitial("--viewer-emissive", "#383F47"),
            metalness: 0.42,
            roughness: 0.3,
          });

          const addPart = (geometry, material, position = [0, 0, 0], rotation = [0, 0, 0]) => {
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.set(...position);
            mesh.rotation.set(...rotation);
            object.add(mesh);
            return mesh;
          };

          // A procedural industrial component: machined housing, collars, vents and fasteners.
          floor.position.y = -1.07;
          addPart(new THREE.CylinderGeometry(1.02, 1.02, 0.16, 48), baseMaterial, [0, -0.96, 0]);
          addPart(new THREE.CylinderGeometry(0.66, 0.78, 1.12, 48, 1), objectMaterial, [0, -0.34, 0]);
          addPart(new THREE.CylinderGeometry(0.7, 0.7, 0.12, 48), accentMaterial, [0, 0.25, 0]);
          addPart(new THREE.CylinderGeometry(0.53, 0.58, 0.13, 48), objectMaterial, [0, 0.36, 0]);
          addPart(new THREE.CylinderGeometry(0.36, 0.36, 0.07, 40), accentCoreMaterial, [0, 0.46, 0]);
          addPart(new THREE.TorusGeometry(0.73, 0.025, 8, 64), accentMaterial, [0, -0.34, 0], [Math.PI / 2, 0, 0]);
          addPart(new THREE.TorusGeometry(0.48, 0.018, 8, 48), accentMaterial, [0, 0.45, 0], [Math.PI / 2, 0, 0]);

          for (let index = 0; index < 10; index += 1) {
            const angle = (index / 10) * Math.PI * 2;
            const radius = 0.665;
            addPart(
              new THREE.BoxGeometry(0.035, 0.46, 0.045),
              baseMaterial,
              [Math.sin(angle) * radius, -0.34, Math.cos(angle) * radius],
              [0, angle, 0]
            );
          }

          for (let index = 0; index < 6; index += 1) {
            const angle = (index / 6) * Math.PI * 2;
            const radius = 0.88;
            addPart(
              new THREE.CylinderGeometry(0.035, 0.035, 0.035, 12),
              accentCoreMaterial,
              [Math.sin(angle) * radius, -0.86, Math.cos(angle) * radius]
            );
          }

          addPart(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 24), accentCoreMaterial, [0.73, -0.38, 0], [0, 0, Math.PI / 2]);
          addPart(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 24), accentCoreMaterial, [-0.73, -0.38, 0], [0, 0, Math.PI / 2]);
          addPart(new THREE.BoxGeometry(0.28, 0.16, 0.035), baseMaterial, [0, -0.35, 0.76]);
          addPart(new THREE.SphereGeometry(0.055, 16, 12), accentMaterial, [0, -0.35, 0.79]);

          setMessage("Estudo procedural de componente industrial em Three.js. Modelos próprios em GLB/glTF poderão ser conectados para apresentar projetos específicos.");
        }

        if (disposed) return;
        const bounds = new THREE.Box3().setFromObject(object);
        const dimensions = bounds.getSize(new THREE.Vector3());
        const sceneStats = { meshes: 0, vertices: 0, triangles: 0, materials: new Set() };
        object.traverse((node) => {
          if (!node.isMesh || !node.geometry) return;
          sceneStats.meshes += 1;
          const position = node.geometry.getAttribute("position");
          sceneStats.vertices += position?.count || 0;
          const indexCount = node.geometry.index?.count || position?.count || 0;
          sceneStats.triangles += Math.floor(indexCount / 3);
          const materials = Array.isArray(node.material) ? node.material : [node.material];
          materials.filter(Boolean).forEach((material) => sceneStats.materials.add(material));
        });
        setSceneInfo({
          meshes: sceneStats.meshes,
          vertices: sceneStats.vertices,
          triangles: sceneStats.triangles,
          materials: sceneStats.materials.size,
          dimensions: [dimensions.x, dimensions.y, dimensions.z].map((value) => value.toFixed(2)),
        });
        syncSceneTheme();
        themeObserver = new MutationObserver(syncSceneTheme);
        themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
        setStatus("ready");
        renderRequestRef.current = requestRender;

        handleVisibilityChange = () => {
          pageVisible = !document.hidden;
          if (pageVisible) requestRender();
          else if (animationFrame !== null) {
            window.cancelAnimationFrame(animationFrame);
            animationFrame = null;
          }
        };
        document.addEventListener("visibilitychange", handleVisibilityChange);

        if (typeof IntersectionObserver !== "undefined") {
          visibilityObserver = new IntersectionObserver((entries) => {
            inViewport = entries.some((entry) => entry.isIntersecting);
            if (inViewport) requestRender();
            else if (animationFrame !== null) {
              window.cancelAnimationFrame(animationFrame);
              animationFrame = null;
            }
          });
          visibilityObserver.observe(mountRef.current);
        }

        if (typeof ResizeObserver !== "undefined") {
          resizeObserver = new ResizeObserver(() => {
            if (!mountRef.current || !renderer || !camera) return;
            const nextWidth = Math.max(1, mountRef.current.clientWidth || 1);
            const nextHeight = Math.max(1, mountRef.current.clientHeight || 1);
            camera.aspect = nextWidth / nextHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(nextWidth, nextHeight);
            requestRender();
          });
          resizeObserver.observe(mountRef.current);
        }
        requestRender();
      } catch {
        if (disposed) return;
        renderer?.dispose();
        renderer?.domElement?.remove();
        disposeSceneResources(scene);
        setStatus("error");
        setMessage("Não foi possível iniciar o 3D neste navegador. O restante do portfólio continua funcionando normalmente.");
      }
    }

    initialize();

    return () => {
      disposed = true;
      renderRequestRef.current = null;
      if (animationFrame !== null) window.cancelAnimationFrame(animationFrame);
      resizeObserver?.disconnect();
      visibilityObserver?.disconnect();
      themeObserver?.disconnect();
      if (handleVisibilityChange) document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (renderer?.domElement && handleContextLost) {
        renderer.domElement.removeEventListener("webglcontextlost", handleContextLost);
      }
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
      disposeSceneResources(scene);
      objectRef.current = null;
    };
  }, [activated, modelUrl]);

  useEffect(() => {
    const syncFullscreen = () => {
      const active = document.fullscreenElement === experienceRef.current;
      setIsFullscreen(active);
      document.body.classList.toggle("is-3d-fullscreen", active);
    };
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => {
      document.removeEventListener("fullscreenchange", syncFullscreen);
      document.body.classList.remove("is-3d-fullscreen");
    };
  }, []);
  async function toggleFullscreen() {
    const target = experienceRef.current;
    if (!target) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (target.requestFullscreen) await target.requestFullscreen();
      else setMessage("A tela cheia não é suportada neste navegador.");
    } catch { setMessage("Não foi possível abrir a tela cheia. A visualização continua disponível no painel."); }
  }
  function updateZoom(value) {
    const next = Number(value);
    if (Number.isFinite(next)) {
      viewRef.current.zoom = next;
      setZoom(next);
      renderRequestRef.current?.();
    }
  }

  useEffect(() => {
    const root = objectRef.current;
    if (!root) return;
    root.traverse((node) => {
      if (!node.isMesh) return;
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.filter(Boolean).forEach((material) => {
        if ("wireframe" in material) material.wireframe = wireframe;
      });
    });
    renderRequestRef.current?.();
  }, [wireframe, activated]);

  function resetView() {
    viewRef.current = { rotationX: -0.22, rotationY: 0.42, zoom: 5.2 };
    setZoom(5.2);
    renderRequestRef.current?.();
  }

  return (
    <section className={`threejs-viewer${compact ? " threejs-viewer--embedded" : " section"}`} aria-labelledby={compact ? undefined : "threejs-viewer-title"}>
      <div className={compact ? "threejs-viewer__container" : "container"}>
        {!compact && (
          <div className="section-head">
            <span className="eyebrow">03 / 3D EM TEMPO REAL</span>
            <div>
              <h2 className="section-title" id="threejs-viewer-title">Um estudo 3D que você pode explorar de verdade.</h2>
              <p className="section-copy">Este componente industrial foi construído proceduralmente em Three.js. Modelos dos projetos específicos serão conectados quando seus arquivos GLB/glTF estiverem disponíveis.</p>
            </div>
          </div>
        )}
        <div className="threejs-viewer__layout" ref={experienceRef}>
          <div
            className="threejs-viewer__stage"
            ref={mountRef}
            role="region"
            aria-label="Cena 3D interativa. Após ativar, use as setas para girar e as teclas mais ou menos para aproximar."
            tabIndex={0}
            onKeyDown={(event) => {
              if (!activated) return;
              const step = event.shiftKey ? 0.18 : 0.07;
              if (event.key === "ArrowLeft") viewRef.current.rotationY -= step;
              else if (event.key === "ArrowRight") viewRef.current.rotationY += step;
              else if (event.key === "ArrowUp") viewRef.current.rotationX = Math.max(-1.1, viewRef.current.rotationX - step);
              else if (event.key === "ArrowDown") viewRef.current.rotationX = Math.min(1.1, viewRef.current.rotationX + step);
              else if (event.key === "+" || event.key === "=") updateZoom(Math.max(3.2, viewRef.current.zoom - 0.3));
              else if (event.key === "-") updateZoom(Math.min(8, viewRef.current.zoom + 0.3));
              else if (event.key === "Home") resetView();
              else return;
              event.preventDefault();
              renderRequestRef.current?.();
            }}
            onPointerDown={(event) => {
              if (!activated || (event.target !== event.currentTarget && event.target.tagName !== "CANVAS")) return;
              event.currentTarget.setPointerCapture?.(event.pointerId);
              event.currentTarget.dataset.dragX = String(event.clientX);
              event.currentTarget.dataset.dragY = String(event.clientY);
            }}
            onPointerMove={(event) => {
              if (!activated || !event.currentTarget.hasPointerCapture?.(event.pointerId)) return;
              const previousX = Number(event.currentTarget.dataset.dragX || event.clientX);
              const previousY = Number(event.currentTarget.dataset.dragY || event.clientY);
              event.currentTarget.dataset.dragX = String(event.clientX);
              event.currentTarget.dataset.dragY = String(event.clientY);
              viewRef.current.rotationY += (event.clientX - previousX) * 0.008;
              viewRef.current.rotationX = Math.max(-1.1, Math.min(1.1, viewRef.current.rotationX + (event.clientY - previousY) * 0.008));
              renderRequestRef.current?.();
            }}
            onPointerUp={(event) => {
              if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
                event.currentTarget.releasePointerCapture(event.pointerId);
              }
            }}
            onPointerCancel={(event) => {
              if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
                event.currentTarget.releasePointerCapture(event.pointerId);
              }
            }}
            onWheel={(event) => {
              if (!activated) return;
              event.preventDefault();
              updateZoom(Math.max(3.2, Math.min(8, viewRef.current.zoom + Math.sign(event.deltaY) * 0.35)));
            }}
          >
            {!activated && (
              <div className="threejs-viewer__status">
                <span className="eyebrow">VISUALIZAÇÃO 3D SOB DEMANDA</span>
                <p>A cena 3D não será carregada durante a rolagem. Ative somente quando quiser explorar.</p>
                <button className="button button--solid" type="button" onClick={() => { setStatus("loading"); setMessage("Preparando a visualização 3D sob demanda…"); setActivated(true); }}>Ativar visualização 3D</button>
              </div>
            )}
            {activated && status !== "ready" && (
              <div className="threejs-viewer__status" role="status">
                <span className="eyebrow">{status === "error" ? "3D INDISPONÍVEL" : "CARREGANDO CENA 3D"}</span>
                <p>{message}</p>
                {status === "error" && <button className="button button--secondary" type="button" onClick={() => { setActivated(false); setStatus("idle"); }}>Voltar ao modo seguro</button>}
              </div>
            )}
            {status === "ready" && <span className="threejs-viewer__hint">ARRASTE PARA GIRAR · ROLE PARA APROXIMAR</span>}
          </div>
          <div className="threejs-viewer__controls">
            <span className="eyebrow">DETALHES DA CENA</span>
            <strong>Three.js · WebGL</strong>
            <p>{message}</p>
            {activated && status === "ready" ? (
              <>
                <label htmlFor="threejs-zoom">Distância da câmera</label>
                <input id="threejs-zoom" type="range" min="3.2" max="8" step="0.1" value={zoom} onChange={(event) => updateZoom(event.target.value)} />
                <div className="threejs-viewer__inspector" aria-label="Estatísticas do modelo">
                  <span className="eyebrow">INSPEÇÃO DO MODELO</span>
                  {sceneInfo ? (
                    <dl>
                      <div><dt>Malhas</dt><dd>{sceneInfo.meshes.toLocaleString("pt-BR")}</dd></div>
                      <div><dt>Vértices</dt><dd>{sceneInfo.vertices.toLocaleString("pt-BR")}</dd></div>
                      <div><dt>Triângulos</dt><dd>{sceneInfo.triangles.toLocaleString("pt-BR")}</dd></div>
                      <div><dt>Materiais</dt><dd>{sceneInfo.materials.toLocaleString("pt-BR")}</dd></div>
                      <div className="threejs-viewer__inspector-dimensions"><dt>Dimensões normalizadas</dt><dd>{sceneInfo.dimensions.join(" × ")}</dd></div>
                    </dl>
                  ) : <p>Calculando informações da geometria…</p>}
                </div>
                <button className="button button--secondary" type="button" aria-pressed={wireframe} onClick={() => setWireframe((value) => !value)}>{wireframe ? "Desativar wireframe" : "Inspecionar wireframe"}</button>
                <button className="button button--secondary" type="button" onClick={toggleFullscreen}>{isFullscreen ? "Sair da tela cheia" : "Explorar em tela cheia ⛶"}</button><button className="button button--secondary" type="button" onClick={resetView}>Redefinir visualização</button>
                <button className="button" type="button" onClick={() => { setActivated(false); setStatus("idle"); }}>Desativar visualização 3D</button>
              </>
            ) : (
              <p className="threejs-viewer__note">A cena gráfica permanece desligada até sua ativação, preservando recursos do navegador durante a navegação.</p>
            )}
            <p className="threejs-viewer__note">Teclado: setas giram · +/− aproximam · Home restaura a visualização.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
