import { describe, expect, it, vi } from "vitest";
import { inspectModelRoot } from "./modelInspection.js";

function makeNode({ name, type = "Object3D", isMesh = false, geometry = null, material = null, children = [] } = {}) {
  const node = { name, type, isMesh, geometry, material, visible: true, parent: null, children };
  children.forEach((child) => { child.parent = node; });
  return node;
}

function makeRoot(children) {
  const root = makeNode({ name: "Scene", type: "Scene", children });
  root.traverse = (callback) => {
    const visit = (node) => { callback(node); node.children.forEach(visit); };
    visit(root);
  };
  return root;
}

describe("inspectModelRoot", () => {
  it("reads hierarchy, mesh geometry, PBR material values and texture dimensions", () => {
    const texture = { isTexture: true, uuid: "texture-1", name: "Base color", image: { width: 1024, height: 512 } };
    const material = {
      uuid: "material-1",
      name: "Paint",
      type: "MeshStandardMaterial",
      metalness: 0.65,
      roughness: 0.3,
      opacity: 1,
      transparent: false,
      color: { getHexString: () => "aabbcc" },
      map: texture,
    };
    const geometry = {
      type: "BufferGeometry",
      index: { count: 36 },
      getAttribute: vi.fn(() => ({ count: 24 })),
    };
    const mesh = makeNode({ name: "Body", type: "Mesh", isMesh: true, geometry, material });
    const root = makeRoot([mesh]);

    const result = inspectModelRoot(root);

    expect(result.nodeCount).toBe(2);
    expect(result.hierarchy).toEqual(expect.arrayContaining([
      expect.objectContaining({ name: "Body", type: "Mesh", depth: 1, isMesh: true }),
    ]));
    expect(result.meshes).toEqual([
      { name: "Body", geometry: "BufferGeometry", vertices: 24, triangles: 12, materials: ["Paint"] },
    ]);
    expect(result.materials[0]).toMatchObject({
      name: "Paint", type: "MeshStandardMaterial", metalness: 0.65, roughness: 0.3, color: "#aabbcc",
    });
    expect(result.textures).toEqual([
      { name: "Base color", slot: "map", format: null, width: 1024, height: 512 },
    ]);
  });

  it("deduplicates shared materials and textures across meshes", () => {
    const texture = { isTexture: true, uuid: "shared-texture" };
    const material = { uuid: "shared-material", type: "MeshPhysicalMaterial", map: texture };
    const geometry = { type: "SphereGeometry", index: null, getAttribute: () => ({ count: 60 }) };
    const root = makeRoot([
      makeNode({ name: "A", isMesh: true, geometry, material }),
      makeNode({ name: "B", isMesh: true, geometry, material }),
    ]);

    const result = inspectModelRoot(root);
    expect(result.meshes).toHaveLength(2);
    expect(result.materials).toHaveLength(1);
    expect(result.textures).toHaveLength(1);
    expect(result.meshes[0].triangles).toBe(20);
  });

  it("limits hierarchy output while retaining the full node count", () => {
    const root = makeRoot(Array.from({ length: 12 }, (_, index) => makeNode({ name: `Node ${index}` })));
    const result = inspectModelRoot(root, 5);
    expect(result.nodeCount).toBe(13);
    expect(result.hierarchy).toHaveLength(5);
    expect(result.hierarchyTruncated).toBe(true);
  });

  it("returns a safe empty snapshot for a missing or invalid root", () => {
    expect(inspectModelRoot(null)).toEqual({
      nodeCount: 0, hierarchy: [], hierarchyTruncated: false, meshes: [], materials: [], textures: [],
    });
  });
});
