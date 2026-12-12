const TEXTURE_SLOTS = [
  "map", "normalMap", "roughnessMap", "metalnessMap", "aoMap",
  "emissiveMap", "alphaMap", "bumpMap", "displacementMap", "envMap", "lightMap",
];

function nodeDepth(node) {
  let depth = 0;
  let current = node?.parent;
  while (current) { depth += 1; current = current.parent; }
  return depth;
}

function readColor(value) {
  if (!value) return null;
  if (typeof value.getHexString === "function") return `#${value.getHexString()}`;
  return null;
}

/**
 * Read-only inspection snapshot for a loaded Three.js object tree.
 * It deliberately reports only values exposed by the loaded scene.
 */
export function inspectModelRoot(root, maxHierarchyNodes = 100) {
  if (!root || typeof root.traverse !== "function") {
    return { nodeCount: 0, hierarchy: [], hierarchyTruncated: false, meshes: [], materials: [], textures: [] };
  }

  const hierarchy = [];
  const meshes = [];
  const materials = new Map();
  const textures = new Map();
  let nodeCount = 0;

  root.traverse((node) => {
    nodeCount += 1;
    if (hierarchy.length < maxHierarchyNodes) {
      hierarchy.push({
        name: node.name || node.type || "Objeto sem nome",
        type: node.type || (node.isMesh ? "Mesh" : "Object3D"),
        depth: nodeDepth(node),
        visible: node.visible !== false,
        isMesh: Boolean(node.isMesh),
      });
    }

    if (!node.isMesh || !node.geometry) return;
    const geometry = node.geometry;
    const position = geometry.getAttribute?.("position");
    const indexCount = geometry.index?.count ?? position?.count ?? 0;
    const assigned = Array.isArray(node.material) ? node.material : [node.material];
    const materialNames = [];

    assigned.filter(Boolean).forEach((material) => {
      const materialId = material.uuid || material.id || material.name || material.type || `material-${materials.size}`;
      materialNames.push(material.name || material.type || "Material");
      if (!materials.has(materialId)) {
        materials.set(materialId, {
          name: material.name || material.type || "Material",
          type: material.type || "Material",
          metalness: Number.isFinite(material.metalness) ? material.metalness : null,
          roughness: Number.isFinite(material.roughness) ? material.roughness : null,
          opacity: Number.isFinite(material.opacity) ? material.opacity : null,
          transparent: Boolean(material.transparent),
          color: readColor(material.color),
        });
      }

      TEXTURE_SLOTS.forEach((slot) => {
        const texture = material[slot];
        if (!texture?.isTexture) return;
        const textureId = texture.uuid || texture.id || texture.name || slot;
        if (!textures.has(textureId)) {
          textures.set(textureId, {
            name: texture.name || slot,
            slot,
            format: texture.format ?? null,
            width: texture.image?.width ?? texture.source?.data?.width ?? null,
            height: texture.image?.height ?? texture.source?.data?.height ?? null,
          });
        }
      });
    });

    meshes.push({
      name: node.name || "Malha sem nome",
      geometry: geometry.type || "BufferGeometry",
      vertices: position?.count ?? 0,
      triangles: Math.floor(indexCount / 3),
      materials: materialNames,
    });
  });

  return {
    nodeCount,
    hierarchy,
    hierarchyTruncated: nodeCount > hierarchy.length,
    meshes,
    materials: [...materials.values()],
    textures: [...textures.values()],
  };
}
