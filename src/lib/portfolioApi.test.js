import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchPublishedModels, normalizePublishedModel } from "./portfolioApi.js";

const validModel = {
  id: 7,
  slug: "playdate-console",
  name: "Playdate",
  description: "Console portátil",
  category: "Hardware",
  file_url: "https://cdn.example.com/models/playdate.glb",
  thumbnail_url: "/media/playdate.webp",
  format: "glb",
  tags: ["console", "handheld"],
  viewer_config: { background: "#111111" },
  size_bytes: 1234,
  checksum_sha256: "a".repeat(64),
  processing_status: "ready",
  published: true,
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("public portfolio model API", () => {
  it("normalizes published GLB records without exposing database IDs as local IDs", () => {
    const asset = normalizePublishedModel(validModel, "https://api.example.com");
    expect(asset).toMatchObject({
      id: "remote-7",
      remoteId: 7,
      name: "Playdate",
      source: "backend",
      storage: "remote",
      file: "https://cdn.example.com/models/playdate.glb",
      thumbnail: "https://api.example.com/media/playdate.webp",
    });
  });

  it("rejects unpublished, unprocessed, unsupported or unsafe model URLs", () => {
    expect(normalizePublishedModel({ ...validModel, published: false }, "https://api.example.com")).toBeNull();
    expect(normalizePublishedModel({ ...validModel, processing_status: "pending" }, "https://api.example.com")).toBeNull();
    expect(normalizePublishedModel({ ...validModel, format: "gltf" }, "https://api.example.com")).toBeNull();
    expect(normalizePublishedModel({ ...validModel, file_url: "javascript:alert(1)" }, "https://api.example.com")).toBeNull();
    expect(normalizePublishedModel({ ...validModel, file_url: "http://cdn.example.com/model.glb" }, "https://api.example.com")).toBeNull();
    expect(normalizePublishedModel({ ...validModel, file_url: "http://localhost:9000/model.glb" }, "http://localhost:8000")).not.toBeNull();
    expect(normalizePublishedModel({ ...validModel, file_url: "https://user:pass@cdn.example.com/model.glb" }, "https://api.example.com")).toBeNull();
  });

  it("requires a secure API origin outside localhost and rejects base paths", async () => {
    await expect(fetchPublishedModels("http://api.example.com")).rejects.toThrow(/HTTPS/);
    await expect(fetchPublishedModels("https://api.example.com/private")).rejects.toThrow(/somente a origem/);
    await expect(fetchPublishedModels("https://user:pass@api.example.com")).rejects.toThrow(/somente a origem/);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [] }));
    await expect(fetchPublishedModels("http://localhost:8000")).resolves.toEqual([]);
  });

  it("does not make network requests when the API base URL is not configured", async () => {
    const request = vi.fn();
    vi.stubGlobal("fetch", request);
    await expect(fetchPublishedModels("")).resolves.toEqual([]);
    expect(request).not.toHaveBeenCalled();
  });

  it("loads and normalizes the public model catalog", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [validModel],
    }));
    await expect(fetchPublishedModels("https://api.example.com")).resolves.toHaveLength(1);
    expect(fetch).toHaveBeenCalledWith("https://api.example.com/api/v1/models", expect.objectContaining({
      method: "GET",
      headers: { Accept: "application/json" },
    }));
  });

  it("rejects invalid API responses so the caller can fall back to local storage", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    await expect(fetchPublishedModels("https://api.example.com")).rejects.toThrow(/HTTP 503/);
  });
});
