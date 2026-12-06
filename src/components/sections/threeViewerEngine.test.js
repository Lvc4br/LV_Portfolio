import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { getCameraFitDistance, normalizeModelRoot, wrapModelRoot } from "./threeViewerEngine.js";

describe("normalizeModelRoot", () => {
  it("centers off-origin models after applying the normalization scale", () => {
    const root = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 4, 6), new THREE.MeshBasicMaterial());
    mesh.position.set(10, 3, -5);
    root.add(mesh);

    const bounds = normalizeModelRoot(THREE, root);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());

    expect(center.x).toBeCloseTo(0, 6);
    expect(center.y).toBeCloseTo(0, 6);
    expect(center.z).toBeCloseTo(0, 6);
    expect(Math.max(size.x, size.y, size.z)).toBeCloseTo(2, 6);
  });


  it("keeps exported scene transforms inside a normalized wrapper", () => {
    const source = new THREE.Group();
    source.position.set(4, -2, 7);
    source.rotation.set(0.2, 0.7, -0.1);
    source.scale.set(1.5, 0.75, 2);
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(2, 4, 6), new THREE.MeshBasicMaterial());
    mesh.position.set(3, 1, -2);
    source.add(mesh);
    const originalPosition = source.position.clone();
    const originalRotation = source.rotation.clone();
    const originalScale = source.scale.clone();

    const wrapper = wrapModelRoot(THREE, source);
    const bounds = normalizeModelRoot(THREE, wrapper);
    const center = bounds.getCenter(new THREE.Vector3());
    const size = bounds.getSize(new THREE.Vector3());

    expect(wrapper).toBeInstanceOf(THREE.Group);
    expect(source.position.toArray()).toEqual(originalPosition.toArray());
    expect(source.rotation.toArray()).toEqual(originalRotation.toArray());
    expect(source.scale.toArray()).toEqual(originalScale.toArray());
    expect(center.x).toBeCloseTo(0, 6);
    expect(center.y).toBeCloseTo(0, 6);
    expect(center.z).toBeCloseTo(0, 6);
    expect(Math.max(size.x, size.y, size.z)).toBeCloseTo(2, 6);
  });

  it("rejects a model without valid geometry bounds", () => {
    expect(() => normalizeModelRoot(THREE, new THREE.Group())).toThrow("Modelo sem geometria válida.");
  });
});


describe("getCameraFitDistance", () => {
  it("keeps the same fit for a square and landscape viewport", () => {
    const square = getCameraFitDistance(2, 1);
    const landscape = getCameraFitDistance(2, 16 / 9);
    expect(landscape).toBeCloseTo(square, 6);
  });

  it("increases camera distance for a narrow portrait viewport", () => {
    const landscape = getCameraFitDistance(2, 16 / 9);
    const portrait = getCameraFitDistance(2, 9 / 16);
    expect(portrait).toBeGreaterThan(landscape);
  });

  it("handles invalid dimensions without returning a non-finite distance", () => {
    expect(Number.isFinite(getCameraFitDistance(0, 0))).toBe(true);
    expect(getCameraFitDistance(2, 0)).toBeGreaterThan(0);
  });
});
