import { disposeSceneResources } from "./threeSceneResources.js";
import { inspectModelRoot } from "./modelInspection.js";
import { fetchViewerModelBuffer } from "../../lib/viewerModelFetch.js";

export function summarizePerformanceSample({ frames = 0, elapsedMs = 0, frameDurations = [], rendererInfo = {} } = {}) {
  const averageFrameSubmissionMs = frameDurations.length
    ? frameDurations.reduce((total, duration) => total + duration, 0) / frameDurations.length
    : 0;
  return {
    fps: elapsedMs > 0 ? Number(((frames * 1000) / elapsedMs).toFixed(1)) : 0,
    averageFrameSubmissionMs: Number(averageFrameSubmissionMs.toFixed(2)),
    drawCalls: rendererInfo.render?.calls ?? 0,
    triangles: rendererInfo.render?.triangles ?? 0,
    geometries: rendererInfo.memory?.geometries ?? 0,
    textures: rendererInfo.memory?.textures ?? 0,
    programs: rendererInfo.programs?.length ?? 0,
    elapsedMs: Number(elapsedMs.toFixed(0)),
  };
}


export function handleViewerKeyboardShortcut(event, controls) {
  const key = event.key;
  if (key === "ArrowLeft") controls.rotateLeft(0.08);
  else if (key === "ArrowRight") controls.rotateLeft(-0.08);
  else if (key === "ArrowUp") controls.rotateUp(0.08);
  else if (key === "ArrowDown") controls.rotateUp(-0.08);
  else if (key === "+" || key === "=") controls.dollyIn(1.15);
  else if (key === "-" || key === "_") controls.dollyOut(1.15);
  else if (key === "Home") controls.reset();
  else return false;

  event.preventDefault();
  controls.update();
  return true;
}

export function isPointerInsideViewerBounds(event, element) {
  if (!element || !Number.isFinite(event?.clientX) || !Number.isFinite(event?.clientY)) return false;
  const bounds = element.getBoundingClientRect();
  return event.clientX >= bounds.left
    && event.clientX <= bounds.right
    && event.clientY >= bounds.top
    && event.clientY <= bounds.bottom;
}

export function getViewerPixelRatio(devicePixelRatio = 1, viewportWidth = 1024) {
  const safeRatio = Number.isFinite(devicePixelRatio) && devicePixelRatio > 0 ? devicePixelRatio : 1;
  return Math.min(safeRatio, viewportWidth <= 760 ? 1.25 : 1.5);
}

export function wrapModelRoot(THREE, source) {
  const wrapper = new THREE.Group();
  wrapper.add(source);
  return wrapper;
}

export function getCameraFitDistance(radius, aspect, verticalFovDegrees = 35, padding = 1.15) {
  const safeRadius = Math.max(Number(radius) || 0, 0.5);
  const safeAspect = Math.max(Number(aspect) || 1, 0.01);
  const verticalHalfFov = (verticalFovDegrees * Math.PI) / 360;
  const horizontalHalfFov = Math.atan(Math.tan(verticalHalfFov) * safeAspect);
  const limitingHalfFov = Math.min(verticalHalfFov, horizontalHalfFov);
  return (safeRadius / Math.sin(limitingHalfFov)) * padding;
}

export function normalizeModelRoot(THREE, root) {
  const initialBounds = new THREE.Box3().setFromObject(root);
  const initialSize = initialBounds.getSize(new THREE.Vector3());
  if (![initialSize.x, initialSize.y, initialSize.z].every(Number.isFinite) || initialSize.length() <= 0) {
    throw new Error("Modelo sem geometria válida.");
  }

  const largestDimension = Math.max(initialSize.x, initialSize.y, initialSize.z);
  root.scale.multiplyScalar(2 / largestDimension);
  root.updateMatrixWorld(true);

  // Center after scaling: Object3D.position is not scaled by its own scale.
  // Centering before scaling leaves off-origin Blender exports displaced.
  const scaledBounds = new THREE.Box3().setFromObject(root);
  root.position.sub(scaledBounds.getCenter(new THREE.Vector3()));
  root.updateMatrixWorld(true);

  return new THREE.Box3().setFromObject(root);
}

export async function createThreeScene(container, modelUrl, onContextLost = () => {}) {
  let THREE, scene, camera, renderer, controls, root, grid, observer, visibilityObserver, raf = null;
  let mixer = null, animationClock = null, animationFrame = null, activeAnimationIndex = null;
  let benchmarkFrame = null, benchmarkActive = false, benchmarkResolve = null;
  let isInViewport = true, pageVisible = !document.hidden, visibilityHandler = null;
  let pmrem = null, environmentTarget = null, environmentScene = null, floor = null;
  let controlChangeHandler = null, contextLostHandler = null, keyboardHandler = null, wheelBoundaryHandler = null;
  const lights = [];
  const animationActions = [];
  const animations = [];

  const pauseAnimationLoop = () => {
    if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    animationFrame = null;
  };
  const stopAnimations = () => {
    pauseAnimationLoop();
    activeAnimationIndex = null;
    animationActions.forEach((action) => action.stop());
  };
  const cancelBenchmark = () => {
    if (benchmarkFrame !== null) cancelAnimationFrame(benchmarkFrame);
    benchmarkFrame = null;
    if (benchmarkActive) {
      benchmarkActive = false;
      const resolve = benchmarkResolve;
      benchmarkResolve = null;
      resolve?.({ cancelled: true });
    }
  };
  const cleanup = () => {
    stopAnimations();
    cancelBenchmark();
    if (raf !== null) cancelAnimationFrame(raf);
    observer?.disconnect();
    visibilityObserver?.disconnect();
    if (visibilityHandler) document.removeEventListener("visibilitychange", visibilityHandler);
    if (controls && controlChangeHandler) controls.removeEventListener("change", controlChangeHandler);
    if (keyboardHandler) renderer?.domElement?.removeEventListener("keydown", keyboardHandler);
    if (wheelBoundaryHandler) renderer?.domElement?.removeEventListener("wheel", wheelBoundaryHandler, true);
    controls?.dispose?.();
    disposeSceneResources(root);
    if (grid) { grid.geometry?.dispose?.(); (Array.isArray(grid.material) ? grid.material : [grid.material]).filter(Boolean).forEach(m => m.dispose?.()); }
    if (contextLostHandler) renderer?.domElement?.removeEventListener("webglcontextlost", contextLostHandler);
    environmentTarget?.dispose?.();
    environmentScene?.dispose?.();
    pmrem?.dispose?.();
    floor?.geometry?.dispose?.();
    floor?.material?.dispose?.();
    renderer?.dispose?.();
    renderer?.forceContextLoss?.();
    renderer?.domElement?.remove?.();
  };
  try {
    THREE = await import("three");
    const [{ OrbitControls }, { RoomEnvironment }] = await Promise.all([
      import("three/addons/controls/OrbitControls.js"),
      import("three/addons/environments/RoomEnvironment.js"),
    ]);
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x111821);
    camera = new THREE.PerspectiveCamera(35, 1, 0.01, 1000);
    const hemi = new THREE.HemisphereLight(0xe6eef8, 0x293746, 2.1);
    const key = new THREE.DirectionalLight(0xffffff, 3.1); key.position.set(4, 7, 5);
    const fill = new THREE.DirectionalLight(0x9db9d8, 1.45); fill.position.set(-5, 2, -4);
    lights.push(hemi, key, fill); scene.add(...lights);
    grid = new THREE.GridHelper(4, 20, 0x64778b, 0x344353);
    grid.material.transparent = true; grid.material.opacity = 0.2; grid.visible = false; scene.add(grid);

    if (modelUrl) {
      const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
      const loader = new GLTFLoader();
      const sourceBuffer = await fetchViewerModelBuffer(modelUrl);
      // Preserve the original Blender transforms: the crank uses non-uniform
      // scale intentionally. Forcing it to [1, 1, 1] stretches the arm and distorts its tip.
      const gltf = await new Promise((resolve, reject) => loader.parse(sourceBuffer, "", resolve, reject));
      // Normalize a clean wrapper so non-identity transforms on the exported
      // glTF scene remain intact; only the wrapper receives centering/scale.
      root = wrapModelRoot(THREE, gltf.scene);
      // Blender exports can preserve hidden state on objects. The portfolio viewer
      // is a product-inspection view, so restore visibility throughout the GLB scene.
      root.traverse((node) => { node.visible = true; });
      (gltf.animations ?? []).forEach((clip, index) => {
        animations.push({ index, name: clip.name || `Animação ${index + 1}`, duration: clip.duration });
      });
      if (animations.length) {
        mixer = new THREE.AnimationMixer(root);
        (gltf.animations ?? []).forEach((clip) => animationActions.push(mixer.clipAction(clip)));
      }
    } else {
      root = new THREE.Group();
      const colors = [0x9eacba, 0x78899b, 0xbac5cf, 0x596b7e, 0x8798aa, 0x6b7c8f];
      const materials = colors.map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.45, metalness: 0.12 }));
      const geometry = new THREE.BoxGeometry(2, 2, 2);
      root.add(new THREE.Mesh(geometry, materials));
      root.add(new THREE.LineSegments(new THREE.EdgesGeometry(geometry), new THREE.LineBasicMaterial({ color: 0x263342 })));
    }
    const bounds = normalizeModelRoot(THREE, root);
    const size = bounds.getSize(new THREE.Vector3());

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "default", failIfMajorPerformanceCaveat: false });
    renderer.setPixelRatio(getViewerPixelRatio(window.devicePixelRatio || 1, window.innerWidth));
    renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight), false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x111821, 1);
    pmrem = new THREE.PMREMGenerator(renderer);
    environmentScene = new RoomEnvironment();
    environmentTarget = pmrem.fromScene(environmentScene, 0.04);
    scene.environment = environmentTarget.texture;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    renderer.domElement.className = "threejs-viewer__canvas";
    renderer.domElement.tabIndex = 0;
    renderer.domElement.setAttribute("aria-label", "Modelo 3D interativo. Use as setas para orbitar, mais e menos para zoom e Home para reenquadrar.");
    keyboardHandler = (event) => {
      if (handleViewerKeyboardShortcut(event, controls)) render();
    };
    renderer.domElement.addEventListener("keydown", keyboardHandler);
    contextLostHandler = (event) => { event.preventDefault(); onContextLost(); };
    renderer.domElement.addEventListener("webglcontextlost", contextLostHandler);
    container.appendChild(renderer.domElement);
    scene.add(root);
    root.traverse((node) => {
      if (!node.isMesh) return;
      node.castShadow = true;
      node.receiveShadow = true;
      if (node.material) {
        (Array.isArray(node.material) ? node.material : [node.material]).forEach((material) => {
          if ("envMapIntensity" in material) material.envMapIntensity = 1.15;
          material.needsUpdate = true;
        });
      }
    });

    grid.position.y = bounds.min.y - Math.max(0.03,(bounds.max.y-bounds.min.y)*0.015);
    const floorSize = Math.max(bounds.getSize(new THREE.Vector3()).length() * 8, 18);
    floor = new THREE.Mesh(
      new THREE.PlaneGeometry(floorSize, floorSize),
      new THREE.MeshStandardMaterial({ color: 0x111821, roughness: 0.82, metalness: 0.08 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = grid.position.y - 0.008;
    floor.receiveShadow = true;
    scene.add(floor);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.1;
    key.shadow.camera.far = Math.max(size.length() * 12, 30);
    key.shadow.bias = -0.00015;
    key.shadow.normalBias = 0.025;
    const sphere = bounds.getBoundingSphere(new THREE.Sphere()), radius = Math.max(sphere.radius,0.5);
    const initialAspect = Math.max(container.clientWidth, 1) / Math.max(container.clientHeight, 1);
    const distance = getCameraFitDistance(radius, initialAspect, camera.fov, 1.15);
    camera.aspect = initialAspect;
    camera.updateProjectionMatrix();
    camera.position.set(distance*0.72,distance*0.52,distance);
    camera.near = Math.max(radius/100,0.001); camera.far = radius*100; camera.updateProjectionMatrix();
    // OrbitControls may retain pointer capture after a drag. In that case a
    // wheel event can still target the canvas even after the pointer leaves it.
    // Let the browser scroll the page instead of zooming the model in that case.
    wheelBoundaryHandler = (event) => {
      if (!isPointerInsideViewerBounds(event, renderer.domElement)) {
        event.stopImmediatePropagation();
      }
    };
    renderer.domElement.addEventListener("wheel", wheelBoundaryHandler, { capture: true, passive: true });
    controls = new OrbitControls(camera,renderer.domElement); controls.enableDamping = false; controls.dampingFactor = 0.06; controls.screenSpacePanning = true;
    controls.minDistance = Math.max(radius*1.05,camera.near*10); controls.maxDistance = Math.max(controls.minDistance*2,radius*12);
    controls.target.copy(bounds.getCenter(new THREE.Vector3())); controls.update(); controls.saveState();

    const stats = { meshes:0, vertices:0, triangles:0, materials:new Set() };
    root.traverse(node => {
      if (!node.isMesh || !node.geometry) return;
      stats.meshes++;
      const positions = node.geometry.getAttribute("position");
      stats.vertices += positions?.count || 0;
      stats.triangles += Math.floor((node.geometry.index?.count || positions?.count || 0)/3);
      (Array.isArray(node.material)?node.material:[node.material]).filter(Boolean).forEach(m=>stats.materials.add(m));
    });
    const dimensions = bounds.getSize(new THREE.Vector3());
    const render = () => {
      if (!isInViewport || !pageVisible) return;
      if (raf !== null) cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        raf = null;
        if (!isInViewport || !pageVisible) return;
        controls.update();
        renderer.render(scene, camera);
      });
    };
    const startAnimationLoop = () => {
      if (!mixer || activeAnimationIndex === null || animationFrame !== null || !isInViewport || !pageVisible) return;
      animationClock.start();
      const tick = () => {
        animationFrame = null;
        if (!mixer || activeAnimationIndex === null || !isInViewport || !pageVisible) return;
        mixer.update(animationClock.getDelta());
        renderer.render(scene, camera);
        animationFrame = requestAnimationFrame(tick);
      };
      animationFrame = requestAnimationFrame(tick);
    };
    const playAnimation = (index) => {
      if (!mixer || !animationActions[index]) return false;
      stopAnimations();
      activeAnimationIndex = index;
      animationActions[index].reset().play();
      animationClock = new THREE.Clock();
      startAnimationLoop();
      return true;
    };
    const runBenchmark = (durationMs = 2000) => {
      if (!renderer) return Promise.resolve({ cancelled: true });
      if (activeAnimationIndex !== null) return Promise.reject(new Error("Pause a animação do modelo antes de iniciar a medição."));
      if (benchmarkActive) return Promise.reject(new Error("Já existe uma medição em andamento."));
      const boundedDuration = Math.min(5000, Math.max(1000, Number(durationMs) || 2000));

      return new Promise((resolve) => {
        benchmarkActive = true;
        benchmarkResolve = resolve;
        let startTimestamp = null;
        let frames = 0;
        const frameDurations = [];
        const finish = (result) => {
          benchmarkActive = false;
          benchmarkFrame = null;
          const complete = benchmarkResolve;
          benchmarkResolve = null;
          complete?.(result);
        };
        const tick = (timestamp) => {
          if (!benchmarkActive) return;
          if (destroyed || !isInViewport || !pageVisible) {
            finish({ cancelled: true });
            return;
          }
          if (startTimestamp === null) startTimestamp = timestamp;
          const before = performance.now();
          renderer.render(scene, camera);
          frameDurations.push(performance.now() - before);
          frames += 1;
          const elapsedMs = timestamp - startTimestamp;
          if (elapsedMs >= boundedDuration) {
            finish({
              cancelled: false,
              ...summarizePerformanceSample({
                frames,
                elapsedMs,
                frameDurations,
                rendererInfo: renderer.info,
              }),
            });
          } else {
            benchmarkFrame = requestAnimationFrame(tick);
          }
        };
        benchmarkFrame = requestAnimationFrame(tick);
      });
    };
    controlChangeHandler = render; controls.addEventListener("change",render);
    const resize = () => {
      const width = Math.max(1, container.clientWidth), height = Math.max(1, container.clientHeight);
      const pixelRatio = getViewerPixelRatio(window.devicePixelRatio || 1, window.innerWidth);
      if (renderer.getPixelRatio() !== pixelRatio) renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      const requiredDistance = getCameraFitDistance(radius, camera.aspect, camera.fov, 1.15);
      const currentDistance = camera.position.distanceTo(controls.target);
      if (currentDistance < requiredDistance) {
        const direction = camera.position.clone().sub(controls.target).normalize();
        camera.position.copy(controls.target).addScaledVector(direction, requiredDistance);
        controls.update();
      }
      render();
    };
    observer = new ResizeObserver(resize);
    observer.observe(container);
    if (typeof IntersectionObserver !== "undefined") {
      visibilityObserver = new IntersectionObserver((entries) => {
        isInViewport = Boolean(entries[0]?.isIntersecting);
        if (isInViewport) { render(); startAnimationLoop(); }
        else {
          if (raf !== null) cancelAnimationFrame(raf);
          raf = null;
          pauseAnimationLoop();
          cancelBenchmark();
        }
      }, { threshold: 0 });
      visibilityObserver.observe(container);
    }
    visibilityHandler = () => {
      pageVisible = !document.hidden;
      if (pageVisible) { render(); startAnimationLoop(); }
      else {
        if (raf !== null) cancelAnimationFrame(raf);
        raf = null;
        pauseAnimationLoop();
        cancelBenchmark();
      }
    };
    document.addEventListener("visibilitychange", visibilityHandler);
    render();
    let destroyed = false;
    return {
      THREE,scene,camera,renderer,controls,root,grid,floor,lights,render,animations,playAnimation,stopAnimations,
      stats:{meshes:stats.meshes,vertices:stats.vertices,triangles:stats.triangles,materials:stats.materials.size,dimensions:[dimensions.x,dimensions.y,dimensions.z].map(n=>n.toFixed(2)).join(" × ")},
      inspection: inspectModelRoot(root),
      runBenchmark,
      destroy(){if(destroyed)return;destroyed=true;cleanup();}
    };
  } catch (error) {
    cleanup();
    throw error;
  }
}