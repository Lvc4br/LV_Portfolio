import { describe, expect, it, vi } from "vitest";
import { importCatalogFile, validateGlbFile } from "./assetLibrary.js";

function createGlb({ magic = 0x46546c67, version = 2, declaredLength = 24, chunkLength = 4, chunkType = 0x4e4f534a } = {}) {
  const bytes = new Uint8Array(24);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, magic, true);
  view.setUint32(4, version, true);
  view.setUint32(8, declaredLength, true);
  view.setUint32(12, chunkLength, true);
  view.setUint32(16, chunkType, true);
  bytes.set([0x7b, 0x7d, 0x20, 0x20], 20);
  return new Blob([bytes], { type: "model/gltf-binary" });
}

describe("asset library file validation", () => {
  it("accepts a structurally valid GLB 2.0 header and JSON chunk", async () => {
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
    await expect(validateGlbFile(createGlb({ chunkType: 0x004e4942 }))).rejects.toThrow(/bloco JSON/i);
    await expect(validateGlbFile(createGlb({ chunkLength: 8 }))).rejects.toThrow(/bloco JSON/i);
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
