import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function MaterialLabPreview({
  roughness,
  metalness,
  clearcoat,
  emissiveIntensity,
}) {
  const mountRef = useRef(null);
  const materialRef = useRef(null);
  const rendererRef = useRef(null);
  const renderRef = useRef(null);
  const initialMaterialRef = useRef({ roughness, metalness, clearcoat, emissiveIntensity });
  const hasAppliedInitialPropsRef = useRef(false);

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

      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
      camera.position.set(0, 0.15, 5.8);

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      rendererRef.current = renderer;

      geometry = new THREE.SphereGeometry(1.35, 64, 48);
      const initialMaterial = initialMaterialRef.current;
      material = new THREE.MeshPhysicalMaterial({
        color: new THREE.Color("#9eafc2"),
        roughness: initialMaterial.roughness,
        metalness: initialMaterial.metalness,
        clearcoat: initialMaterial.clearcoat,
        clearcoatRoughness: 0.2,
        emissive: new THREE.Color("#233d5c"),
        emissiveIntensity: initialMaterial.emissiveIntensity,
      });
      materialRef.current = material;

      const sphere = new THREE.Mesh(geometry, material);
      scene.add(sphere);

      const ambient = new THREE.HemisphereLight("#dce8f5", "#18202c", 1.45);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight("#fff1dc", 3.2);
      keyLight.position.set(-3.5, 4, 4);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight("#78a9df", 2.4);
      rimLight.position.set(3, 1.5, -3);
      scene.add(rimLight);

      const fillLight = new THREE.PointLight("#d9e6ff", 16, 12);
      fillLight.position.set(2, -2, 4);
      scene.add(fillLight);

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
        materialRef.current = null;
        rendererRef.current = null;
        renderRef.current = null;
        material.dispose();
        geometry.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    } catch {
      fallbackElement = document.createElement("p");
      fallbackElement.className = "material-lab-preview__fallback";
      fallbackElement.setAttribute("role", "status");
      fallbackElement.textContent = "A prévia 3D precisa de suporte a WebGL neste navegador. Os controles e parâmetros continuam disponíveis.";
      mount.appendChild(fallbackElement);
      rendererRef.current = null;
      renderRef.current = null;
      materialRef.current = null;
      renderer?.dispose();
      geometry?.dispose();
      material?.dispose();
      return () => fallbackElement?.remove();
    }
  }, []);

  useEffect(() => {
    const material = materialRef.current;
    const renderer = rendererRef.current;
    const mount = mountRef.current;
    if (!material || !renderer || !mount) return;
    if (!hasAppliedInitialPropsRef.current) {
      hasAppliedInitialPropsRef.current = true;
      return;
    }

    material.roughness = roughness;
    material.metalness = metalness;
    material.clearcoat = clearcoat;
    material.emissiveIntensity = emissiveIntensity;

    const { width, height } = mount.getBoundingClientRect();
    renderer.setSize(Math.max(width, 1), Math.max(height, 1), false);
    renderRef.current?.();
  }, [roughness, metalness, clearcoat, emissiveIntensity]);

  return (
    <div className="material-lab-preview">
      <div
        ref={mountRef}
        className="material-lab-preview__canvas"
        role="group"
        aria-label={`Esfera 3D com rugosidade ${Math.round(roughness * 100)}%, metalness ${Math.round(metalness * 100)}%, verniz ${Math.round(clearcoat * 100)}% e emissão ${emissiveIntensity.toFixed(2)}`}
      />
      <span className="material-lab-preview__caption">THREE.JS / MESH PHYSICAL MATERIAL</span>
    </div>
  );
}
