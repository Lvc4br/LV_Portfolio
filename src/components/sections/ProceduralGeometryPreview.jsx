import { useEffect, useRef } from "react";
import * as THREE from "three";
import { createParametricTorusGeometry, PROCEDURAL_TORUS_DEFAULTS } from "../../lib/proceduralGeometry.js";

export default function ProceduralGeometryPreview({
  radialSegments,
  tubeSegments,
  waveAmplitude,
  twist,
}) {
  const mountRef = useRef(null);
  const meshRef = useRef(null);
  const rendererRef = useRef(null);
  const renderRef = useRef(null);
  const initialPropsRef = useRef({ radialSegments, tubeSegments, waveAmplitude, twist });
  const skipInitialUpdateRef = useRef(true);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    let renderer;
    let geometry;
    let material;
    let resizeObserver;
    let fallbackElement;

    try {
      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#090b10");
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0.2, 4.8);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.1;
      rendererRef.current = renderer;

      geometry = createParametricTorusGeometry(initialPropsRef.current);
      material = new THREE.MeshStandardMaterial({
        color: new THREE.Color("#9eafc2"),
        metalness: 0.68,
        roughness: 0.32,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.rotation.x = -0.28;
      mesh.rotation.y = 0.35;
      meshRef.current = mesh;
      scene.add(mesh);

      scene.add(new THREE.HemisphereLight("#dce8f5", "#18202c", 1.5));
      const key = new THREE.DirectionalLight("#fff1dc", 3.1);
      key.position.set(-3, 4, 4);
      scene.add(key);
      const rim = new THREE.DirectionalLight("#78a9df", 2.5);
      rim.position.set(3, 1.5, -3);
      scene.add(rim);

      const render = () => {
        const { width, height } = mount.getBoundingClientRect();
        const safeWidth = Math.max(width, 1);
        const safeHeight = Math.max(height, 1);
        renderer.setSize(safeWidth, safeHeight, false);
        camera.aspect = safeWidth / safeHeight;
        camera.updateProjectionMatrix();
        renderer.render(scene, camera);
      };
      renderRef.current = render;
      renderer.domElement.setAttribute("aria-hidden", "true");
      mount.appendChild(renderer.domElement);
      render();

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(render);
        resizeObserver.observe(mount);
      } else {
        window.addEventListener("resize", render);
      }

      return () => {
        resizeObserver?.disconnect();
        window.removeEventListener("resize", render);
        const currentGeometry = meshRef.current?.geometry;
        currentGeometry?.dispose();
        material.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        meshRef.current = null;
        rendererRef.current = null;
        renderRef.current = null;
      };
    } catch {
      fallbackElement = document.createElement("p");
      fallbackElement.className = "procedural-geometry-preview__fallback";
      fallbackElement.setAttribute("role", "status");
      fallbackElement.textContent = "A prévia 3D precisa de suporte a WebGL neste navegador. Os parâmetros e o código gerado continuam disponíveis.";
      mount.appendChild(fallbackElement);
      renderer?.dispose();
      geometry?.dispose();
      material?.dispose();
      meshRef.current = null;
      rendererRef.current = null;
      renderRef.current = null;
      return () => fallbackElement?.remove();
    }
  }, []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    if (skipInitialUpdateRef.current) {
      skipInitialUpdateRef.current = false;
      return;
    }
    const nextGeometry = createParametricTorusGeometry({
      radialSegments,
      tubeSegments,
      waveAmplitude,
      twist,
    });
    const previousGeometry = mesh.geometry;
    mesh.geometry = nextGeometry;
    previousGeometry.dispose();
    renderRef.current?.();
  }, [radialSegments, tubeSegments, waveAmplitude, twist]);

  return (
    <div className="procedural-geometry-preview">
      <div
        ref={mountRef}
        className="procedural-geometry-preview__canvas"
        role="group"
        aria-label={`Geometria toroidal paramétrica: ${radialSegments} segmentos radiais, ${tubeSegments} segmentos no tubo, amplitude ${waveAmplitude.toFixed(2)} e torção ${twist.toFixed(2)}`}
      />
      <span className="procedural-geometry-preview__caption">THREE.JS / BUFFER GEOMETRY</span>
    </div>
  );
}

export { PROCEDURAL_TORUS_DEFAULTS };
