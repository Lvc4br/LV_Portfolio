import { afterEach, describe, expect, it, vi } from "vitest";
import { fetchProjectVisibility, fetchPublishedModels, fetchPublishedProjects, fetchPublishedProjectMedia, getPublicApiBaseUrl, mergePublishedProjectMetadata, normalizePublishedModel, normalizePublishedProject, normalizePublishedProjectMedia, submitContactMessage } from "./portfolioApi.js";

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


const validProject = {
  id: 12,
  slug: "atem-mini-pro",
  title: "ATEM Mini Pro — revisão",
  description: "Descrição atualizada pelo catálogo público.",
  category: "3D",
  image_url: "https://cdn.example.com/projects/atem.webp",
  published: true,
  featured: true,
  featured_order: 2,
};


const validContact = {
  name: "Visitante",
  email: "visitante@example.com",
  subject: "Contato pelo portfólio",
  message: "Gostaria de conversar sobre um projeto.",
  honeypot: "",
  privacy_consent: true,
  privacy_notice_version: "2026-11-28",
};

describe("public contact API client", () => {
  it("validates the configured public API origin and posts the consented contact payload", async () => {
    expect(getPublicApiBaseUrl("https://api.example.com/")).toBe("https://api.example.com");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ status: "received" }),
    }));
    await expect(submitContactMessage(validContact, "https://api.example.com")).resolves.toEqual({ status: "received" });
    expect(fetch).toHaveBeenCalledWith("https://api.example.com/api/v1/contact", expect.objectContaining({
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(validContact),
      signal: expect.any(AbortSignal),
    }));
  });

  it("rejects insecure public origins and invalid consent before sending personal data", async () => {
    const request = vi.fn();
    vi.stubGlobal("fetch", request);
    expect(() => getPublicApiBaseUrl("http://api.example.com")).toThrow(/HTTPS/);
    await expect(submitContactMessage(validContact, "http://api.example.com")).rejects.toThrow(/HTTPS/);
    await expect(submitContactMessage({ ...validContact, privacy_consent: false }, "https://api.example.com")).rejects.toThrow(/contrato de contato/i);
    expect(request).not.toHaveBeenCalled();
  });

  it("rejects HTTP failures and unexpected acknowledgement payloads", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 503 }));
    await expect(submitContactMessage(validContact, "https://api.example.com")).rejects.toThrow(/HTTP 503/);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: "queued" }) }));
    await expect(submitContactMessage(validContact, "https://api.example.com")).rejects.toThrow(/confirmação.*inválida/i);
  });
});

describe("public portfolio project API", () => {
  it("normalizes only published project metadata and validates public image URLs", () => {
    expect(normalizePublishedProject(validProject, "https://api.example.com")).toMatchObject({
      remoteId: 12,
      slug: "atem-mini-pro",
      apiTitle: "ATEM Mini Pro — revisão",
      apiDescription: "Descrição atualizada pelo catálogo público.",
      apiCategory: "3D",
      apiImage: "https://cdn.example.com/projects/atem.webp",
      featured: true,
      featuredOrder: 2,
      source: "backend",
    });
    expect(normalizePublishedProject({ ...validProject, published: false }, "https://api.example.com")).toBeNull();
    expect(normalizePublishedProject({ ...validProject, slug: "../unsafe" }, "https://api.example.com")).toBeNull();
    expect(normalizePublishedProject({ ...validProject, title: " " }, "https://api.example.com")).toBeNull();
    expect(normalizePublishedProject({ ...validProject, image_url: "javascript:alert(1)" }, "https://api.example.com")?.apiImage).toBeNull();
  });

  it("merges remote metadata only into matching local slugs and preserves rich local case-study data", () => {
    const local = [
      { id: "atem-mini-pro", title: "Local title", status: "Complete", caseStudy: [{ title: "Evidence" }], tools: ["Blender"] },
      { id: "playdate-console", title: "Playdate", status: "Complete" },
    ];
    const remote = [normalizePublishedProject(validProject, "https://api.example.com")];
    const merged = mergePublishedProjectMetadata(local, remote);
    expect(merged[0]).toMatchObject({
      id: "atem-mini-pro",
      title: "Local title",
      apiTitle: "ATEM Mini Pro — revisão",
      apiCategory: "3D",
      caseStudy: [{ title: "Evidence" }],
      tools: ["Blender"],
    });
    expect(merged[1]).toEqual(local[1]);
  });

  it("uses the visibility manifest to remove managed drafts without hiding unmanaged local fallback projects", () => {
    const local = [
      { id: "atem-mini-pro", title: "ATEM" },
      { id: "playdate-console", title: "Playdate" },
      { id: "local-only", title: "Local fallback" },
    ];
    const remote = [normalizePublishedProject(validProject, "https://api.example.com")];
    const merged = mergePublishedProjectMetadata(local, remote, {
      managed_slugs: ["atem-mini-pro", "playdate-console"],
      published_slugs: ["atem-mini-pro"],
    });
    expect(merged.map((item) => item.id)).toEqual(["atem-mini-pro", "local-only"]);
  });

  it("normalizes complete remote projects and appends new slugs to the catalogue", () => {
    const remoteProject = normalizePublishedProject({
      ...validProject,
      slug: "new-3d-study",
      area: "3d",
      number: "23",
      status: "In progress",
      image_alt: "Render do novo estudo",
      disciplines: ["modeling"],
      specialties: ["product-visualization"],
      tools: ["Blender"],
      gallery: [
        { src: "https://cdn.example.com/projects/detail.webp", alt: "Detalhe", kind: "render" },
        { src: "javascript:alert(1)", alt: "Unsafe", kind: "render" },
      ],
      case_study: [{ title: "Objetivo", description: "Documentar o processo." }],
      repository_url: "https://github.com/example/new-3d-study",
      visual: "visual--product",
      visual_label: "NOVO ESTUDO",
      model_url: "models/new-study.glb",
    }, "https://api.example.com");

    expect(remoteProject).toMatchObject({
      area: "3d",
      number: "23",
      status: "In progress",
      tools: ["Blender"],
      gallery: [{ src: "https://cdn.example.com/projects/detail.webp", alt: "Detalhe", kind: "render" }],
      caseStudy: [{ title: "Objetivo", description: "Documentar o processo." }],
      repositoryUrl: "https://github.com/example/new-3d-study",
      modelUrl: "models/new-study.glb",
    });

    const merged = mergePublishedProjectMetadata([], [remoteProject]);
    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({
      id: "new-3d-study",
      portfolioTier: "study",
      title: "ATEM Mini Pro — revisão",
      area: "3d",
      status: "In progress",
      tools: ["Blender"],
    });
  });

  it("preserves local editorial data when older API records do not include expanded fields", () => {
    const local = [{ id: "atem-mini-pro", area: "3d", status: "Complete", tools: ["Blender"], caseStudy: [{ title: "Evidence" }] }];
    const remote = [normalizePublishedProject(validProject, "https://api.example.com")];
    expect(mergePublishedProjectMetadata(local, remote)[0]).toMatchObject({
      area: "3d",
      status: "Complete",
      tools: ["Blender"],
      caseStudy: [{ title: "Evidence" }],
    });
  });

  it("fetches and validates the minimal catalog visibility manifest", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ managed_slugs: ["atem-mini-pro"], published_slugs: [] }) }));
    await expect(fetchProjectVisibility("https://api.example.com")).resolves.toEqual({ managed_slugs: ["atem-mini-pro"], published_slugs: [] });
    expect(fetch).toHaveBeenCalledWith("https://api.example.com/api/v1/projects/catalog-visibility", expect.objectContaining({ method: "GET" }));
  });

  it("fetches the published project endpoint and validates its response shape", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [validProject],
    }));
    await expect(fetchPublishedProjects("https://api.example.com")).resolves.toMatchObject([
      { slug: "atem-mini-pro", apiTitle: "ATEM Mini Pro — revisão" },
    ]);
    expect(fetch).toHaveBeenCalledWith("https://api.example.com/api/v1/projects", expect.objectContaining({
      method: "GET",
      headers: { Accept: "application/json" },
    }));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => ({ projects: [] }) }));
    await expect(fetchPublishedProjects("https://api.example.com")).rejects.toThrow(/catálogo de projetos inválido/i);
  });

  it("returns no remote projects when the API origin is not configured", async () => {
    const request = vi.fn();
    vi.stubGlobal("fetch", request);
    await expect(fetchPublishedProjects("")).resolves.toEqual([]);
    expect(request).not.toHaveBeenCalled();
  });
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


describe("public project media API", () => {
  const media = {
    id: 44, media_type: "video", role: "primary", title: "Making of",
    alt: "", description: "Bastidores", public_url: "https://cdn.example.com/projects/demo.mp4",
    thumbnail_url: null, content_type: "video/mp4", size_bytes: 2048, checksum_sha256: "b".repeat(64),
  };

  it("normalizes published media and rejects unsafe URLs or invalid records", () => {
    expect(normalizePublishedProjectMedia(media, "https://api.example.com")).toMatchObject({
      id: 44, mediaType: "video", role: "primary", url: "https://cdn.example.com/projects/demo.mp4",
      contentType: "video/mp4", sizeBytes: 2048,
    });
    expect(normalizePublishedProjectMedia({ ...media, public_url: "javascript:alert(1)" }, "https://api.example.com")).toBeNull();
    expect(normalizePublishedProjectMedia({ ...media, size_bytes: -1 }, "https://api.example.com")).toBeNull();
    expect(normalizePublishedProjectMedia({ ...media, media_type: "executable" }, "https://api.example.com")).toBeNull();
  });

  it("fetches only the public project media endpoint and handles unpublished projects", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: true, json: async () => [media] }));
    await expect(fetchPublishedProjectMedia("atem-mini-pro", "https://api.example.com")).resolves.toMatchObject([
      { id: 44, mediaType: "video" },
    ]);
    expect(fetch).toHaveBeenCalledWith("https://api.example.com/api/v1/projects/atem-mini-pro/media", expect.objectContaining({ method: "GET" }));
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 404 }));
    await expect(fetchPublishedProjectMedia("draft-project", "https://api.example.com")).resolves.toEqual([]);
  });
});
