import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

const threeMock = vi.hoisted(() => ({
  materials: [],
  render: vi.fn(),
  throwRenderer: false,
}));

vi.mock("three", () => {
  class Scene {
    add() {}
  }
  class Color {
    constructor(value) { this.value = value; }
  }
  class PerspectiveCamera {
    constructor() { this.position = { set: vi.fn() }; }
    updateProjectionMatrix() {}
  }
  class WebGLRenderer {
    constructor() {
      if (threeMock.throwRenderer) throw new Error("WebGL unavailable");
      this.domElement = document.createElement("canvas");
    }
    setPixelRatio() {}
    setSize() {}
    render(...args) { threeMock.render(...args); }
    dispose() {}
  }
  class SphereGeometry {
    dispose() {}
  }
  class MeshPhysicalMaterial {
    constructor(options) {
      Object.assign(this, options);
      threeMock.materials.push(this);
    }
    dispose() {}
  }
  class Mesh {
    constructor(geometry, material) {
      this.geometry = geometry;
      this.material = material;
    }
  }
  class DirectionalLight {
    constructor() { this.position = { set() {} }; }
  }
  class HemisphereLight {}
  class PointLight {
    constructor() { this.position = { set() {} }; }
  }

  return {
    Scene,
    Color,
    PerspectiveCamera,
    WebGLRenderer,
    SphereGeometry,
    MeshPhysicalMaterial,
    Mesh,
    DirectionalLight,
    HemisphereLight,
    PointLight,
    SRGBColorSpace: "srgb",
    ACESFilmicToneMapping: "aces",
  };
});

import MaterialLabPreview from "./MaterialLabPreview.jsx";

afterEach(() => {
  cleanup();
  threeMock.materials.length = 0;
  threeMock.render.mockClear();
  threeMock.throwRenderer = false;
});

describe("MaterialLabPreview", () => {
  it("creates a physical Three.js material and updates its live properties", () => {
    const { rerender } = render(
      <MaterialLabPreview roughness={0.28} metalness={0.72} clearcoat={0.65} emissiveIntensity={0.25} />
    );

    expect(threeMock.materials).toHaveLength(1);
    expect(threeMock.materials[0]).toMatchObject({
      roughness: 0.28,
      metalness: 0.72,
      clearcoat: 0.65,
      emissiveIntensity: 0.25,
    });

    rerender(
      <MaterialLabPreview roughness={0.8} metalness={0.1} clearcoat={0.2} emissiveIntensity={1.4} />
    );

    expect(threeMock.materials[0]).toMatchObject({
      roughness: 0.8,
      metalness: 0.1,
      clearcoat: 0.2,
      emissiveIntensity: 1.4,
    });
    expect(threeMock.render).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("group", { name: /rugosidade 80%, metalness 10%/i })).toBeInTheDocument();
  });

  it("provides a readable fallback when WebGL initialization fails", () => {
    threeMock.throwRenderer = true;
    render(
      <MaterialLabPreview roughness={0.28} metalness={0.72} clearcoat={0.65} emissiveIntensity={0.25} />
    );

    expect(screen.getByRole("status")).toHaveTextContent(/precisa de suporte a WebGL/i);
  });
});
