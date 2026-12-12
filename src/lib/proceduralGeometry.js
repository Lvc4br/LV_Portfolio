import * as THREE from "three";

export const PROCEDURAL_TORUS_DEFAULTS = Object.freeze({
  radialSegments: 64,
  tubeSegments: 24,
  waveAmplitude: 0.16,
  twist: 0.35,
});

const clampInteger = (value, min, max) => Math.min(max, Math.max(min, Math.round(Number(value) || min)));
const clampFinite = (value, min, max) => {
  const number = Number(value);
  return Math.min(max, Math.max(min, Number.isFinite(number) ? number : min));
};

/**
 * Builds a deterministic, wave-deformed torus using direct BufferGeometry.
 * Segment counts are bounded to keep interactive updates predictable.
 */
export function createParametricTorusGeometry({
  radialSegments = PROCEDURAL_TORUS_DEFAULTS.radialSegments,
  tubeSegments = PROCEDURAL_TORUS_DEFAULTS.tubeSegments,
  waveAmplitude = PROCEDURAL_TORUS_DEFAULTS.waveAmplitude,
  twist = PROCEDURAL_TORUS_DEFAULTS.twist,
} = {}) {
  const radial = clampInteger(radialSegments, 16, 128);
  const tube = clampInteger(tubeSegments, 8, 64);
  const amplitude = clampFinite(waveAmplitude, 0, 0.5);
  const twistAmount = clampFinite(twist, -2, 2);
  const majorRadius = 1.05;
  const minorRadius = 0.38;
  const positions = [];
  const indices = [];

  for (let i = 0; i <= radial; i += 1) {
    const u = (i / radial) * Math.PI * 2;
    for (let j = 0; j <= tube; j += 1) {
      const v = (j / tube) * Math.PI * 2;
      const phase = v + twistAmount * Math.sin(u);
      const ringRadius = majorRadius + minorRadius * Math.cos(phase);
      const wave = amplitude * Math.sin(3 * u) * Math.cos(v);
      positions.push(
        ringRadius * Math.cos(u),
        ringRadius * Math.sin(u),
        minorRadius * Math.sin(phase) + wave,
      );
    }
  }

  for (let i = 0; i < radial; i += 1) {
    for (let j = 0; j < tube; j += 1) {
      const a = i * (tube + 1) + j;
      const b = a + tube + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}
