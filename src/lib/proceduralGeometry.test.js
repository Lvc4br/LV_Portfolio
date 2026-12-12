import { describe, expect, it } from "vitest";
import {
  createParametricTorusGeometry,
  PROCEDURAL_TORUS_DEFAULTS,
} from "./proceduralGeometry.js";

const readAttribute = (geometry, name) => geometry.getAttribute(name);

describe("createParametricTorusGeometry", () => {
  it("creates a bounded indexed geometry with the expected vertex and index counts", () => {
    const geometry = createParametricTorusGeometry(PROCEDURAL_TORUS_DEFAULTS);
    const expectedVertices = (64 + 1) * (24 + 1);
    expect(readAttribute(geometry, "position").count).toBe(expectedVertices);
    expect(geometry.index.count).toBe(64 * 24 * 6);
    expect(geometry.boundingSphere).not.toBeNull();
    geometry.dispose();
  });

  it("clamps segment counts and numeric parameters to safe ranges", () => {
    const geometry = createParametricTorusGeometry({
      radialSegments: 1000,
      tubeSegments: 1,
      waveAmplitude: 8,
      twist: -20,
    });
    expect(readAttribute(geometry, "position").count).toBe((128 + 1) * (8 + 1));
    expect(geometry.index.count).toBe(128 * 8 * 6);
    geometry.dispose();
  });

  it("produces finite positions and normals", () => {
    const geometry = createParametricTorusGeometry();
    for (const name of ["position", "normal"]) {
      const values = readAttribute(geometry, name).array;
      expect(Array.from(values).every(Number.isFinite)).toBe(true);
    }
    geometry.dispose();
  });

  it("changes the generated surface when deformation parameters change", () => {
    const baseline = createParametricTorusGeometry({ waveAmplitude: 0, twist: 0 });
    const deformed = createParametricTorusGeometry({ waveAmplitude: 0.4, twist: 1.2 });
    expect(Array.from(readAttribute(baseline, "position").array)).not.toEqual(
      Array.from(readAttribute(deformed, "position").array)
    );
    baseline.dispose();
    deformed.dispose();
  });
});
