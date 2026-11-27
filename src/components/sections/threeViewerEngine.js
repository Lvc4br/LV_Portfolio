function repairPlaydateCrankGLB(sourceBuffer) {
  const source = sourceBuffer.slice(0);
  const view = new DataView(source);
  if (view.getUint32(0, true) !== 0x46546c67 || view.getUint32(4, true) !== 2) return sourceBuffer;

  const jsonLength = view.getUint32(12, true);
  const jsonStart = 20;
  const document = JSON.parse(new TextDecoder().decode(new Uint8Array(source, jsonStart, jsonLength)));
  const crankIndex = document.nodes?.findIndex((node) => node.name === "crank" && Array.isArray(node.children)) ?? -1;
  if (crankIndex < 0) return sourceBuffer;

  const crank = document.nodes[crankIndex];
  const currentScale = crank.scale ?? [1, 1, 1];
  if (Math.max(...currentScale) >= 0.7) return sourceBuffer;

  const binHeader = jsonStart + jsonLength;
  const binLength = view.getUint32(binHeader, true);
  const binStart = binHeader + 8;
  const bin = new Uint8Array(source, binStart, binLength).slice();

  crank.scale = [1, 1, 1];
  const binView = new DataView(bin.buffer);
  for (const animation of document.animations ?? []) {
    for (const channel of animation.channels ?? []) {
      if (channel.target?.node !== crankIndex || channel.target?.path !== "scale") continue;
      const sampler = animation.samplers?.[channel.sampler];
      const accessor = document.accessors?.[sampler?.output];
      const bufferView = document.bufferViews?.[accessor?.bufferView];
      if (!accessor || !bufferView || accessor.type !== "VEC3" || accessor.componentType !== 5126) continue;
      const start = (bufferView.byteOffset ?? 0) + (accessor.byteOffset ?? 0);
      for (let i = 0; i < accessor.count; i++) {
        binView.setFloat32(start + i * 12, 1, true);
        binView.setFloat32(start + i * 12 + 4, 1, true);
        binView.setFloat32(start + i * 12 + 8, 1, true);
      }
    }
  }

  const encoder = new TextEncoder();
  let json = encoder.encode(JSON.stringify(document));
  const paddedLength = Math.ceil(json.length / 4) * 4;
  if (paddedLength !== json.length) {
    const padded = new Uint8Array(paddedLength);
    padded.set(json);
    padded.fill(0x20, json.length);
    json = padded;
  }

  const totalLength = 12 + 8 + json.length + 8 + bin.length;
  const output = new ArrayBuffer(totalLength);
  const outputView = new DataView(output);
  outputView.setUint32(0, 0x46546c67, true);
  outputView.setUint32(4, 2, true);
  outputView.setUint32(8, totalLength, true);
  outputView.setUint32(12, json.length, true);
  outputView.setUint32(16, 0x4e4f534a, true);
  new Uint8Array(output, 20, json.length).set(json);
  const outputBinHeader = 20 + json.length;
  outputView.setUint32(outputBinHeader, bin.length, true);
  outputView.setUint32(outputBinHeader + 4, 0x004e4942, true);
  new Uint8Array(output, outputBinHeader + 8, bin.length).set(bin);
  return output;
}

export async function createThreeScene(container, modelUrl, onContextLost = () => {}) {
  let THREE, scene, camera, renderer, controls, root, grid, observer, raf = null;
  let mixer = null, animationClock = null, animationFrame = null;
  let controlChangeHandler = null, contextLostHandler = null;
  const lights = [];
  const animationActions = [];
  const animations = [];

  const disposeTree = (object) => {
    object?.traverse?.((node) => {
      node.geometry?.dispose?.();
      const mats = Array.isArray(node.material) ? node.material : [node.material];
      mats.filter(Boolean).forEach((material) => {
        for (const value of Object.values(material)) if (value?.isTexture) value.dispose();
        material.dispose?.();
      });
    });
  };
  const stopAnimations = () => {
    if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    animationFrame = null;
    animationActions.forEach((action) => action.stop());
  };
  const cleanup = () => {
    stopAnimations();
    if (raf !== null) cancelAnimationFrame(raf);
    observer?.disconnect();
    if (controls && controlChangeHandler) controls.removeEventListener("change", controlChangeHandler);
    controls?.dispose?.();
    disposeTree(root);
    if (grid) { grid.geometry?.dispose?.(); (Array.isArray(grid.material) ? grid.material : [grid.material]).filter(Boolean).forEach(m => m.dispose?.()); }
    if (contextLostHandler) renderer?.domElement?.removeEventListener("webglcontextlost", contextLostHandler);
    renderer?.dispose?.();
    renderer?.forceContextLoss?.();
    renderer?.domElement?.remove?.();
  };
  try {
    THREE = await import("three");
    const { OrbitControls } = await import("three/addons/controls/OrbitControls.js");
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0xe8edf2);
    camera = new THREE.PerspectiveCamera(35, 1, 0.01, 1000);
    const hemi = new THREE.HemisphereLight(0xffffff, 0x718090, 1.9);
    const key = new THREE.DirectionalLight(0xffffff, 2.8); key.position.set(4, 7, 5);
    const fill = new THREE.DirectionalLight(0xc8d9ef, 1.2); fill.position.set(-5, 2, -4);
    lights.push(hemi, key, fill); scene.add(...lights);
    grid = new THREE.GridHelper(12, 24, 0x99a7b5, 0xcbd3dc);
    grid.material.transparent = true; grid.material.opacity = 0.55; scene.add(grid);

    if (modelUrl) {
      const { GLTFLoader } = await import("three/addons/loaders/GLTFLoader.js");
      const loader = new GLTFLoader();
      const response = await fetch(modelUrl);
      if (!response.ok) throw new Error(`Não foi possível carregar o modelo 3D (HTTP ${response.status}).`);
      const sourceBuffer = await response.arrayBuffer();
      const repairedBuffer = repairPlaydateCrankGLB(sourceBuffer);
      const gltf = await new Promise((resolve, reject) => loader.parse(repairedBuffer, "", resolve, reject));
      root = gltf.scene;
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
    const initial = new THREE.Box3().setFromObject(root);
    const size = initial.getSize(new THREE.Vector3());
    if (![size.x,size.y,size.z].every(Number.isFinite) || size.length() <= 0) throw new Error("Modelo sem geometria válida.");
    root.position.sub(initial.getCenter(new THREE.Vector3()));
    const largest = Math.max(size.x,size.y,size.z);
    if (largest > 0) root.scale.multiplyScalar(2/largest);
    root.updateMatrixWorld(true);

    renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "default", failIfMajorPerformanceCaveat: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(Math.max(1, container.clientWidth), Math.max(1, container.clientHeight), false);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.domElement.className = "threejs-viewer__canvas";
    contextLostHandler = (event) => { event.preventDefault(); onContextLost(); };
    renderer.domElement.addEventListener("webglcontextlost", contextLostHandler);
    container.appendChild(renderer.domElement);
    scene.add(root);

    const bounds = new THREE.Box3().setFromObject(root);
    grid.position.y = bounds.min.y - Math.max(0.03,(bounds.max.y-bounds.min.y)*0.015);
    const sphere = bounds.getBoundingSphere(new THREE.Sphere()), radius = Math.max(sphere.radius,0.5);
    const distance = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov/2)) * 1.15;
    camera.position.set(distance*0.72,distance*0.52,distance);
    camera.near = Math.max(radius/100,0.001); camera.far = radius*100; camera.updateProjectionMatrix();
    controls = new OrbitControls(camera,renderer.domElement); controls.enableDamping = false; controls.screenSpacePanning = true;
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
    const render = () => { if (raf !== null) cancelAnimationFrame(raf); raf = requestAnimationFrame(()=>{raf=null;renderer.render(scene,camera);}); };
    const playAnimation = (index) => {
      if (!mixer || !animationActions[index]) return false;
      stopAnimations();
      animationActions[index].reset().play();
      animationClock = new THREE.Clock();
      const tick = () => {
        if (!mixer || animationFrame === null) return;
        mixer.update(animationClock.getDelta());
        renderer.render(scene,camera);
        animationFrame = requestAnimationFrame(tick);
      };
      animationFrame = requestAnimationFrame(tick);
      return true;
    };
    controlChangeHandler = render; controls.addEventListener("change",render);
    const resize = () => { const width=Math.max(1,container.clientWidth),height=Math.max(1,container.clientHeight);renderer.setSize(width,height,false);camera.aspect=width/height;camera.updateProjectionMatrix();render(); };
    observer = new ResizeObserver(resize); observer.observe(container); render();
    let destroyed = false;
    return {
      THREE,scene,camera,renderer,controls,root,grid,lights,render,animations,playAnimation,stopAnimations,
      stats:{meshes:stats.meshes,vertices:stats.vertices,triangles:stats.triangles,materials:stats.materials.size,dimensions:[dimensions.x,dimensions.y,dimensions.z].map(n=>n.toFixed(2)).join(" × ")},
      destroy(){if(destroyed)return;destroyed=true;cleanup();}
    };
  } catch (error) {
    cleanup();
    throw error;
  }
}