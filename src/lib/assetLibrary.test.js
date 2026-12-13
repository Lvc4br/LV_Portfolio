import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { describe, expect, it, vi } from "vitest";
import { importCatalogFile, validateGlbFile } from "./assetLibrary.js";

function createGlb({ magic = 0x46546c67, version = 2, declaredLength, chunkLength, chunkType = 0x4e4f534a, json = '{"asset":{"version":"2.0"}}', trailingBytes = 0 } = {}) {
  const encoded = new TextEncoder().encode(json);
  const actualChunkLength = Math.ceil(encoded.length / 4) * 4;
  const bytes = new Uint8Array(20 + actualChunkLength + trailingBytes);
  bytes.fill(0x20, 20);
  bytes.set(encoded, 20);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, magic, true);
  view.setUint32(4, version, true);
  view.setUint32(8, declaredLength ?? bytes.length, true);
  view.setUint32(12, chunkLength ?? actualChunkLength, true);
  view.setUint32(16, chunkType, true);
  return new Blob([bytes], { type: "model/gltf-binary" });
}

describe("asset library file validation", () => {
  it("accepts the canonical cubo.glb fixture from the repository", async () => {
    const bytes = readFileSync(resolve(process.cwd(), "assets/cubo.glb"));
    const fixture = new Blob([bytes], { type: "model/gltf-binary" });
    await expect(validateGlbFile(fixture)).resolves.toBe(true);
  });

  it("loads the canonical cubo.glb fixture with Three.js GLTFLoader", async () => {
    const bytes = readFileSync(resolve(process.cwd(), "assets/cubo.glb"));
    const arrayBuffer = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(arrayBuffer).set(bytes);
    const gltf = await new GLTFLoader().parseAsync(arrayBuffer, "");

    expect(gltf.scene).toBeTruthy();
    let meshCount = 0;
    gltf.scene.traverse((object) => {
      if (object.isMesh) meshCount += 1;
    });
    expect(meshCount).toBeGreaterThan(0);
  });

  it("accepts a valid GLB 2.0 header, chunk table and glTF document", async () => {
    await expect(validateGlbFile(createGlb())).resolves.toBe(true);
  });

  it("rejects files with an invalid GLB magic signature", async () => {
    await expect(validateGlbFile(createGlb({ magic: 0 }))).rejects.toThrow(/cabeçalho GLB 2.0/i);
  });

  it("rejects unsupported versions and mismatched declared lengths", async () => {
    await expect(validateGlbFile(createGlb({ version: 1 }))).rejects.toThrow(/cabeçalho GLB 2.0/i);
    await expect(validateGlbFile(createGlb({ declaredLength: 25 }))).rejects.toThrow(/cabeçalho GLB 2.0/i);
  });

  it("rejects a non-JSON first chunk and chunk lengths outside the file", async () => {
    await expect(validateGlbFile(createGlb({ chunkType: 0x004e4942 }))).rejects.toThrow(/primeiro bloco JSON/i);
    await expect(validateGlbFile(createGlb({ chunkLength: 4096 }))).rejects.toThrow(/tamanho inválido/i);
  });

  it("rejects malformed JSON and documents that do not declare glTF 2.0", async () => {
    await expect(validateGlbFile(createGlb({ json: "{not-json" }))).rejects.toThrow(/JSON.*corrompido/i);
    await expect(validateGlbFile(createGlb({ json: '{"asset":{"version":"1.0"}}' }))).rejects.toThrow(/asset.version 2.0/i);
  });

  it("rejects incomplete trailing chunk headers", async () => {
    await expect(validateGlbFile(createGlb({ trailingBytes: 4 }))).rejects.toThrow(/cabeçalho de bloco incompleto/i);
  });

  it("rejects files that are too small or exceed the local storage limit", async () => {
    await expect(validateGlbFile(new Blob(["tiny"]))).rejects.toThrow(/incompleto/i);
    const oversized = { size: 100 * 1024 * 1024 + 1, slice: vi.fn() };
    await expect(validateGlbFile(oversized)).rejects.toThrow(/100 MB/i);
    expect(oversized.slice).not.toHaveBeenCalled();
  });

  it("rejects malformed JSON catalogs before attempting IndexedDB writes", async () => {
    const invalidCatalog = new Blob(["{invalid"], { type: "application/json" });
    await expect(importCatalogFile(invalidCatalog)).rejects.toThrow(/JSON válido/i);
  });

  it("rejects catalog files that exceed the import size limit", async () => {
    const oversized = { size: 5 * 1024 * 1024 + 1, text: vi.fn() };
    await expect(importCatalogFile(oversized)).rejects.toThrow(/5 MB/i);
    expect(oversized.text).not.toHaveBeenCalled();
  });
});
