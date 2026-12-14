import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { getCameraFitDistance, getViewerPixelRatio, handleViewerKeyboardShortcut, isPointerInsideViewerBounds, normalizeModelRoot, summarizePerformanceSample, wrapModelRoot } from "./threeViewerEngine.js";


describe("summarizePerformanceSample", () => {
  it("calculates frame submission rate and reports renderer counters as measured", () => {
    expect(summarizePerformanceSample({
      frames: 120,
      elapsedMs: 2000,
      frameDurations: [1, 2, 3],
      rendererInfo: {
        render: { calls: 8, triangles: 2400 },
        memory: { geometries: 3, textures: 2 },
        programs: [{}, {}, {}],
      },
    })).toEqual({
      fps: 60,
      averageFrameSubmissionMs: 2,
      drawCalls: 8,
      triangles: 2400,
      geometries: 3,
      textures: 2,
      programs: 3,
      elapsedMs: 2000,
    });
  });

  it("returns zero FPS when elapsed time is unavailable and safe defaults for counters", () => {
    expect(summarizePerformanceSample()).toEqual({
      fps: 0,
      averageFrameSubmissionMs: 0,
      drawCalls: 0,
      triangles: 0,
      geometries: 0,
      textures: 0,
      programs: 0,
      elapsedMs: 0,
    });
  });
});

describe("handleViewerKeyboardShortcut", () => {
  it.each([
    ["ArrowLeft", "rotateLeft", 0.08],
    ["ArrowRight", "rotateLeft", -0.08],
    ["ArrowUp", "rotateUp", 0.08],
    ["ArrowDown", "rotateUp", -0.08],
    ["+", "dollyIn", 1.15],
    ["-", "dollyOut", 1.15],
    ["Home", "reset", undefined],
  ])("maps %s to the expected camera control", (key, method, amount) => {
    const controls = {
      rotateLeft: vi.fn(), rotateUp: vi.fn(), dollyIn: vi.fn(),
      dollyOut: vi.fn(), reset: vi.fn(), update: vi.fn(),
    };
    const event = { key, preventDefault: vi.fn() };

    expect(handleViewerKeyboardShortcut(event, controls)).toBe(true);
    if (amount === undefined) expect(controls[method]).toHaveBeenCalledOnce();
    else expect(controls[method]).toHaveBeenCalledWith(amount);
    expect(controls.update).toHaveBeenCalledOnce();
    expect(event.preventDefault).toHaveBeenCalledOnce();
  });

  it("leaves unrelated keys to the browser", () => {
    const controls = { update: vi.fn() };
    const event = { key: "Tab", preventDefault: vi.fn() };
    expect(handleViewerKeyboardShortcut(event, controls)).toBe(false);
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(controls.update).not.toHaveBeenCalled();
  });
});

describe("isPointerInsideViewerBounds", () => {
  it("allows wheel zoom only while the pointer is within the canvas bounds", () => {
    const element = {
      getBoundingClientRect: () => ({ left: 100, top: 50, right: 500, bottom: 350 }),
    };

    expect(isPointerInsideViewerBounds({ clientX: 250, clientY: 200 }, element)).toBe(true);
    expect(isPointerInsideViewerBounds({ clientX: 90, clientY: 200 }, element)).toBe(false);
    expect(isPointerInsideViewerBounds({ clientX: 250, clientY: 360 }, element)).toBe(false);
  });

  it("fails closed when pointer coordinates or the canvas are unavailable", () => {
    const element = { getBoundingClientRect: () => ({ left: 0, top: 0, right: 10, bottom: 10 }) };
    expect(isPointerInsideViewerBounds({ clientX: Number.NaN, clientY: 5 }, element)).toBe(false);
    expect(isPointerInsideViewerBounds({ clientX: 5, clientY: 5 }, null)).toBe(false);
  });
});

describe("getViewerPixelRatio", () => {
  it("caps pixel density more aggressively on narrow screens", () => {
    expect(getViewerPixelRatio(3, 390)).toBe(1.25);
    expect(getViewerPixelRatio(3, 1440)).toBe(1.5);
    expect(getViewerPixelRatio(1, 1440)).toBe(1);
  });

  it("falls back safely when the device pixel ratio is invalid", () => {
    expect(getViewerPixelRatio(0, 390)).toBe(1);
    expect(getViewerPixelRatio(Number.NaN, 1440)).toBe(1);
  });
});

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
