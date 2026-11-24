import { useEffect, useRef, useState } from "react";
import { disposeSceneResources } from "./threeSceneResources.js";

export default function ThreeJSViewer({ modelUrl = null }) {
  const mountRef = useRef(null);
  const [status, setStatus] = useState("loading");
  const [message, setMessage] = useState("Preparando a cena 3D em tempo real…");
  const [zoom, setZoom] = useState(5.2);
  const viewRef = useRef({ rotationX: -0.22, rotationY: 0.42, zoom: 5.2 });
  const renderRequestRef = useRef(null);

  useEffect(() => {
    let disposed = false;
    let renderer;
    let animationFrame;
    let resizeObserver;
    let intersectionObserver;
    let visibilityObserver;
    let inViewport = true;
    let pageVisible = !document.hidden;
    let handleVisibilityChange;
    let scene;
    let camera;
    let object;

    async function initialize() {
      try {
        const THREE = await import("three");
        if (disposed || !mountRef.current) return;

        scene = new THREE.Scene();
        scene.background = new THREE.Color("#101114");
        scene.fog = new THREE.Fog("#101114", 8, 18);

        const width = mountRef.current.clientWidth || 640;
        const height = mountRef.current.clientHeight || 440;
        camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
        camera.position.set(0, 0.4, viewRef.current.zoom);

        const isSmallScreen = window.matchMedia("(max-width: 760px)").matches;
        renderer = new THREE.WebGLRenderer({
          antialias: !isSmallScreen,
          alpha: false,
          powerPreference: isSmallScreen ? "low-power" : "high-performance",
        });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isSmallScreen ? 1.25 : 1.75));
        renderer.setSize(width, height);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.15;
        renderer.domElement.setAttribute("aria-label", "Objeto 3D interativo em Three.js. Arraste para girar e use a roda do mouse ou o controle de escala para aproximar.");
        mountRef.current.replaceChildren(renderer.domElement);

        scene.add(new THREE.HemisphereLight(0xdce7ff, 0x171015, 2.1));
        const keyLight = new THREE.DirectionalLight(0xffffff, 3.4);
        keyLight.position.set(4, 5, 6);
        scene.add(keyLight);
        const rimLight = new THREE.PointLight(0xe52b49, 26, 12);
        rimLight.position.set(-4, 1.5, -2);
        scene.add(rimLight);

        const floor = new THREE.Mesh(
          new THREE.CircleGeometry(5.5, 64),
          new THREE.MeshStandardMaterial({ color: "#191b20", roughness: 0.92, metalness: 0.05 })
        );
        floor.rotation.x = -Math.PI / 2;
        floor.position.y = -1.7;
        scene.add(floor);

        const grid = new THREE.GridHelper(10, 24, 0x393b43, 0x25272e);
        grid.position.y = -1.68;
        scene.add(grid);

        object = new THREE.Group();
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
          setMessage("Modelo GLB/glTF carregado. Arraste para explorá-lo.");
        } else {
          const material = new THREE.MeshPhysicalMaterial({
            color: "#b8bdc7",
            metalness: 0.78,
            roughness: 0.23,
            clearcoat: 0.9,
            clearcoatRoughness: 0.18,
          });
          const knot = new THREE.Mesh(new THREE.TorusKnotGeometry(0.92, 0.29, isSmallScreen ? 120 : 180, isSmallScreen ? 18 : 28, 2, 3), material);
          object.add(knot);

          const accent = new THREE.Mesh(
            new THREE.TorusGeometry(1.43, 0.025, 10, isSmallScreen ? 80 : 120),
            new THREE.MeshBasicMaterial({ color: "#e52b49" })
          );
          accent.rotation.x = Math.PI * 0.36;
          accent.rotation.y = Math.PI * 0.18;
          object.add(accent);

          const core = new THREE.Mesh(
            new THREE.SphereGeometry(0.12, 24, 24),
            new THREE.MeshStandardMaterial({ color: "#e52b49", emissive: "#5c0718", metalness: 0.35, roughness: 0.25 })
          );
          object.add(core);
          setMessage("Estudo procedural em Three.js. Adicione um arquivo GLB/glTF para exibir aqui um modelo do portfólio.");
        }

        if (disposed) return;
        setStatus("ready");

        function render() {
          if (disposed || !inViewport || !pageVisible) return;
          object.rotation.x = viewRef.current.rotationX;
          object.rotation.y = viewRef.current.rotationY;
          camera.position.z = viewRef.current.zoom;
          renderer.render(scene, camera);
        }

        function requestRender() {
          if (disposed || !inViewport || !pageVisible || animationFrame != null) return;
          animationFrame = window.requestAnimationFrame(() => {
            animationFrame = null;
            render();
          });
        }

        function updateRenderActivity() {
          if (!disposed && inViewport && pageVisible) {
            requestRender();
          } else if (animationFrame != null) {
            window.cancelAnimationFrame(animationFrame);
            animationFrame = null;
          }
        }

        renderRequestRef.current = requestRender;

        handleVisibilityChange = () => {
          pageVisible = !document.hidden;
          updateRenderActivity();
        };
        document.addEventListener("visibilitychange", handleVisibilityChange);

        if (typeof IntersectionObserver !== "undefined") {
          visibilityObserver = new IntersectionObserver((entries) => {
            inViewport = entries.some((entry) => entry.isIntersecting);
            updateRenderActivity();
          });
          visibilityObserver.observe(mountRef.current);
        }
        updateRenderActivity();

        if (typeof ResizeObserver !== "undefined") resizeObserver = new ResizeObserver(() => {
          if (!mountRef.current || !renderer || !camera) return;
          const nextWidth = mountRef.current.clientWidth || 1;
          const nextHeight = mountRef.current.clientHeight || 1;
          camera.aspect = nextWidth / nextHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(nextWidth, nextHeight);
          renderRequestRef.current?.();
        });
        resizeObserver?.observe(mountRef.current);
      } catch {
        if (disposed) return;
        setStatus("error");
        setMessage("Não foi possível iniciar o renderizador 3D. Verifique o suporte a WebGL e o pacote local do Three.js.");
      }
    }

    if (typeof IntersectionObserver === "undefined" || !mountRef.current) {
      initialize();
    } else {
      intersectionObserver = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          intersectionObserver.disconnect();
          initialize();
        }
      }, { rootMargin: "160px" });
      intersectionObserver.observe(mountRef.current);
    }

    return () => {
      disposed = true;
      renderRequestRef.current = null;
      if (animationFrame != null) window.cancelAnimationFrame(animationFrame);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      visibilityObserver?.disconnect();
      if (handleVisibilityChange) document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (renderer) {
        renderer.dispose();
        renderer.domElement.remove();
      }
      disposeSceneResources(scene);
    };
  }, [modelUrl]);

  function updateZoom(value) {
    const next = Number(value);
    if (Number.isFinite(next)) {
      viewRef.current.zoom = next;
      setZoom(next);
      renderRequestRef.current?.();
    }
  }

  function resetView() {
    viewRef.current = { rotationX: -0.22, rotationY: 0.42, zoom: 5.2 };
    setZoom(5.2);
    renderRequestRef.current?.();
  }


  return (
    <section className="threejs-viewer section" aria-labelledby="threejs-viewer-title">
      <div className="container">
        <div className="section-head">
          <span className="eyebrow">03 / 3D EM TEMPO REAL</span>
          <div>
            <h2 className="section-title" id="threejs-viewer-title">Um modelo que você pode explorar de verdade.</h2>
            <p className="section-copy">Renderizado com Three.js. Arraste para orbitar o objeto e use o controle de escala para ajustar a câmera.</p>
          </div>
        </div>
        <div className="threejs-viewer__layout">
          <div
            className="threejs-viewer__stage"
            ref={mountRef}
            role="region"
            aria-label="Cena 3D interativa. Use as setas para girar e as teclas mais ou menos para aproximar."
            tabIndex={0}
            onKeyDown={(event) => {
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
              if (event.target !== event.currentTarget && event.target.tagName !== "CANVAS") return;
              event.currentTarget.setPointerCapture?.(event.pointerId);
              event.currentTarget.dataset.dragX = String(event.clientX);
              event.currentTarget.dataset.dragY = String(event.clientY);
            }}
            onPointerMove={(event) => {
              if (!event.currentTarget.hasPointerCapture?.(event.pointerId)) return;
              const previousX = Number(event.currentTarget.dataset.dragX || event.clientX);
              const previousY = Number(event.currentTarget.dataset.dragY || event.clientY);
              event.currentTarget.dataset.dragX = String(event.clientX);
              event.currentTarget.dataset.dragY = String(event.clientY);
              viewRef.current.rotationY += (event.clientX - previousX) * 0.008;
              viewRef.current.rotationX = Math.max(-1.1, Math.min(1.1, viewRef.current.rotationX + (event.clientY - previousY) * 0.008));
              renderRequestRef.current?.();
            }}
            onPointerUp={(event) => event.currentTarget.releasePointerCapture?.(event.pointerId)}
            onPointerCancel={(event) => event.currentTarget.releasePointerCapture?.(event.pointerId)}
            onWheel={(event) => {
              event.preventDefault();
              updateZoom(Math.max(3.2, Math.min(8, viewRef.current.zoom + Math.sign(event.deltaY) * 0.35)));
            }}
          >
            {status !== "ready" && (
              <div className="threejs-viewer__status" role="status">
                <span className="eyebrow">{status === "error" ? "WEBGL INDISPONÍVEL" : "CARREGANDO CENA 3D"}</span>
                <p>{message}</p>
              </div>
            )}
            {status === "ready" && <span className="threejs-viewer__hint">ARRASTE PARA GIRAR · ROLE PARA APROXIMAR</span>}
          </div>
          <div className="threejs-viewer__controls">
            <span className="eyebrow">DETALHES DA CENA</span>
            <strong>Three.js · WebGL</strong>
            <p>{message}</p>
            <label htmlFor="threejs-zoom">Distância da câmera</label>
            <input id="threejs-zoom" type="range" min="3.2" max="8" step="0.1" value={zoom} onChange={(event) => updateZoom(event.target.value)} />
            <button className="button button--secondary" type="button" onClick={resetView}>Redefinir visualização</button>
            <p className="threejs-viewer__note">Teclado: setas giram · +/− aproximam · Home restaura a visualização.</p>
            <p className="threejs-viewer__note">O repositório ainda não contém modelos GLB/glTF. Este objeto procedural valida o renderizador em tempo real; modelos específicos de cada projeto poderão ser conectados pela propriedade <code>modelUrl</code>.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
