const REQUEST_TIMEOUT_MS = 8000;

function getApiBaseUrl() {
  return (import.meta.env?.VITE_API_BASE_URL || "").trim().replace(/\/$/, "");
}

function safeModelUrl(value, baseUrl) {
  if (typeof value !== "string" || !value.trim()) return null;
  try {
    const url = new URL(value, baseUrl);
    const isLocalDevelopment = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.protocol !== "https:" && !isLocalDevelopment) return null;
    if (url.username || url.password) return null;
    return url.href;
  } catch {
    return null;
  }
}

export function normalizePublishedModel(model, baseUrl) {
  if (!model || typeof model !== "object" || !Number.isInteger(model.id)) return null;
  const file = safeModelUrl(model.file_url, baseUrl);
  if (!file || model.format !== "glb" || model.processing_status !== "ready" || model.published !== true) return null;

  return {
    id: `remote-${model.id}`,
    remoteId: model.id,
    slug: model.slug,
    name: model.name || model.slug || `Modelo ${model.id}`,
    description: model.description || "",
    type: "model-3d",
    format: "glb",
    category: model.category || "Sem categoria",
    tags: Array.isArray(model.tags) ? model.tags.filter((tag) => typeof tag === "string") : [],
    file,
    thumbnail: safeModelUrl(model.thumbnail_url, baseUrl),
    version: "1.0.0",
    source: "backend",
    storage: "remote",
    metadata: {
      size: Number.isSafeInteger(model.size_bytes) ? model.size_bytes : null,
      checksumSha256: typeof model.checksum_sha256 === "string" ? model.checksum_sha256 : null,
    },
    viewerConfig: model.viewer_config && typeof model.viewer_config === "object" ? model.viewer_config : {},
  };
}

function safeAssetReference(value, baseUrl) {
  if (typeof value !== "string" || !value.trim()) return null;
  const reference = value.trim();
  if (reference.startsWith("https://")) return safeModelUrl(reference, baseUrl);
  if (reference.startsWith("/") && !reference.startsWith("//") && !reference.split("/").includes("..") && !reference.includes("\\")) {
    return reference;
  }
  if (/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(reference) && !reference.split("/").includes("..")) {
    return reference;
  }
  return null;
}

function validateApiBaseUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error("VITE_API_BASE_URL deve ser uma URL absoluta válida.");
  }
  const isLocalDevelopment = url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
  if (url.protocol !== "https:" && !isLocalDevelopment) {
    throw new Error("A API pública deve usar HTTPS fora do desenvolvimento local.");
  }
  if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("VITE_API_BASE_URL deve conter somente a origem da API, sem credenciais, caminho ou parâmetros.");
  }
  return url.origin;
}

export async function fetchPublishedModels(baseUrl = getApiBaseUrl()) {
  if (!baseUrl) return [];
  baseUrl = validateApiBaseUrl(baseUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${baseUrl}/api/v1/models`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`API de modelos indisponível (HTTP ${response.status}).`);
    const payload = await response.json();
    if (!Array.isArray(payload)) throw new Error("A API retornou um catálogo de modelos inválido.");
    return payload.map((model) => normalizePublishedModel(model, baseUrl)).filter(Boolean);
  } finally {
    clearTimeout(timeout);
  }
}


export function normalizePublishedProject(project, baseUrl) {
  if (!project || typeof project !== "object" || !Number.isInteger(project.id)) return null;
  if (project.published !== true || typeof project.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug)) return null;
  if (typeof project.title !== "string" || !project.title.trim()) return null;

  const labels = (value) => Array.isArray(value)
    ? [...new Set(value.filter((item) => typeof item === "string").map((item) => item.trim()).filter(Boolean))]
    : [];
  const gallery = Array.isArray(project.gallery)
    ? project.gallery.flatMap((item) => {
      if (!item || typeof item !== "object" || typeof item.alt !== "string" || !item.alt.trim()) return [];
      const src = safeAssetReference(item.src, baseUrl);
      if (!src) return [];
      const kinds = ["render", "reference", "concept", "material", "wireframe", "screenshot", "interface"];
      return [{ src, alt: item.alt.trim(), kind: kinds.includes(item.kind) ? item.kind : "render" }];
    })
    : [];
  const caseStudy = Array.isArray(project.case_study)
    ? project.case_study.filter((item) =>
      item && typeof item.title === "string" && item.title.trim() &&
      typeof item.description === "string" && item.description.trim()
    ).map((item) => ({ title: item.title.trim(), description: item.description.trim() }))
    : [];
  const videoSrc = safeAssetReference(project.video?.src, baseUrl);
  const video = videoSrc && typeof project.video?.title === "string" && project.video.title.trim()
    ? {
      src: videoSrc,
      title: project.video.title.trim(),
      poster: safeAssetReference(project.video.poster, baseUrl) || "",
    }
    : null;
  const codeSample = project.code_sample &&
    typeof project.code_sample.title === "string" &&
    typeof project.code_sample.language === "string" &&
    typeof project.code_sample.code === "string"
    ? {
      title: project.code_sample.title,
      language: project.code_sample.language,
      note: typeof project.code_sample.note === "string" ? project.code_sample.note : "",
      code: project.code_sample.code,
    }
    : null;
  const validStatuses = ["Complete", "In progress", "Planned", "Archive", "Unspecified"];

  return {
    remoteId: project.id,
    slug: project.slug,
    apiTitle: project.title.trim(),
    apiDescription: typeof project.description === "string" ? project.description.trim() : "",
    apiCategory: typeof project.category === "string" ? project.category.trim() : "",
    apiImage: safeModelUrl(project.image_url, baseUrl),
    number: typeof project.number === "string" ? project.number : "",
    area: ["3d", "code"].includes(project.area) ? project.area : null,
    status: validStatuses.includes(project.status) ? project.status : null,
    featured: project.featured === true,
    featuredOrder: Number.isInteger(project.featured_order) ? project.featured_order : 0,
    imageAlt: typeof project.image_alt === "string" ? project.image_alt : "",
    disciplines: labels(project.disciplines),
    specialties: labels(project.specialties),
    tools: labels(project.tools),
    gallery,
    caseStudy,
    video,
    codeSample,
    visual: typeof project.visual === "string" ? project.visual : "",
    visualLabel: typeof project.visual_label === "string" ? project.visual_label : "",
    galleryLabel: typeof project.gallery_label === "string" ? project.gallery_label : "",
    galleryNotice: typeof project.gallery_notice === "string" ? project.gallery_notice : "",
    sourceNotice: typeof project.source_notice === "string" ? project.source_notice : "",
    repositoryUrl: safeModelUrl(project.repository_url, baseUrl) || "",
    repositoryLabel: typeof project.repository_label === "string" ? project.repository_label : "",
    prototypeFile: safeAssetReference(project.prototype_file, baseUrl) || "",
    modelUrl: safeAssetReference(project.model_url, baseUrl) || "",
    source: "backend",
  };
}

export function mergePublishedProjectMetadata(localProjects, remoteProjects, visibility = null) {
  const managedSlugs = new Set(Array.isArray(visibility?.managed_slugs) ? visibility.managed_slugs : []);
  const publishedSlugs = new Set(Array.isArray(visibility?.published_slugs) ? visibility.published_slugs : []);
  const visibleLocal = visibility ? localProjects.filter((project) => !managedSlugs.has(project.id) || publishedSlugs.has(project.id)) : localProjects;
  const localIds = new Set(visibleLocal.map((project) => project.id));
  const remoteBySlug = new Map(remoteProjects.map((project) => [project.slug, project]));
  const mergedLocal = visibleLocal.map((project) => {
    const remote = remoteBySlug.get(project.id);
    if (!remote) return project;
    return {
      ...project,
      apiTitle: remote.apiTitle || null,
      apiDescription: remote.apiDescription || null,
      apiCategory: remote.apiCategory || null,
      apiImage: remote.apiImage || null,
      number: remote.number || project.number,
      area: remote.area || project.area,
      status: remote.status && remote.status !== "Unspecified" ? remote.status : project.status,
      featured: remote.featured,
      featuredOrder: remote.featuredOrder,
      imageAlt: remote.imageAlt || project.imageAlt,
      disciplines: remote.disciplines.length ? remote.disciplines : project.disciplines,
      specialties: remote.specialties.length ? remote.specialties : project.specialties,
      tools: remote.tools.length ? remote.tools : project.tools,
      gallery: remote.gallery.length ? remote.gallery : project.gallery,
      caseStudy: remote.caseStudy.length ? remote.caseStudy : project.caseStudy,
      video: remote.video || project.video,
      codeSample: remote.codeSample || project.codeSample,
      visual: remote.visual || project.visual,
      visualLabel: remote.visualLabel || project.visualLabel,
      galleryLabel: remote.galleryLabel || project.galleryLabel,
      galleryNotice: remote.galleryNotice || project.galleryNotice,
      sourceNotice: remote.sourceNotice || project.sourceNotice,
      repositoryUrl: remote.repositoryUrl || project.repositoryUrl,
      repositoryLabel: remote.repositoryLabel || project.repositoryLabel,
      prototypeFile: remote.prototypeFile || project.prototypeFile,
      modelUrl: remote.modelUrl || project.modelUrl,
      apiSource: "backend",
    };
  });

  const newProjects = remoteProjects
    .filter((project) => !localIds.has(project.slug) && project.area)
    .map((project) => ({
      id: project.slug,
      portfolioTier: "study",
      number: project.number,
      title: project.apiTitle,
      category: project.apiCategory || (project.area === "3d" ? "3D" : "Code"),
      area: project.area,
      status: project.status || "Unspecified",
      featured: project.featured,
      featuredOrder: project.featuredOrder,
      description: project.apiDescription,
      image: project.apiImage,
      imageAlt: project.imageAlt,
      disciplines: project.disciplines,
      specialties: project.specialties,
      tools: project.tools,
      gallery: project.gallery,
      caseStudy: project.caseStudy,
      video: project.video,
      codeSample: project.codeSample,
      visual: project.visual,
      visualLabel: project.visualLabel,
      galleryLabel: project.galleryLabel,
      galleryNotice: project.galleryNotice,
      sourceNotice: project.sourceNotice,
      repositoryUrl: project.repositoryUrl,
      repositoryLabel: project.repositoryLabel,
      prototypeFile: project.prototypeFile,
      modelUrl: project.modelUrl,
      apiTitle: project.apiTitle,
      apiDescription: project.apiDescription,
      apiCategory: project.apiCategory,
      apiImage: project.apiImage,
      apiSource: "backend",
      source: "backend",
    }));

  return [...mergedLocal, ...newProjects];
}

export async function fetchProjectVisibility(baseUrl = getApiBaseUrl()) {
  if (!baseUrl) return null;
  const origin = validateApiBaseUrl(baseUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${origin}/api/v1/projects/catalog-visibility`, { method: "GET", headers: { Accept: "application/json" }, signal: controller.signal });
    if (!response.ok) throw new Error(`Visibilidade do catálogo indisponível (HTTP ${response.status}).`);
    const payload = await response.json();
    const validSlug = (value) => typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
    if (!payload || !Array.isArray(payload.managed_slugs) || !Array.isArray(payload.published_slugs) || !payload.managed_slugs.every(validSlug) || !payload.published_slugs.every(validSlug)) throw new Error("A API retornou o estado de publicação do catálogo em formato inválido.");
    return { managed_slugs: payload.managed_slugs, published_slugs: payload.published_slugs };
  } finally { clearTimeout(timeout); }
}

export async function fetchPublishedProjects(baseUrl = getApiBaseUrl()) {
  if (!baseUrl) return [];
  baseUrl = validateApiBaseUrl(baseUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${baseUrl}/api/v1/projects`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`API de projetos indisponível (HTTP ${response.status}).`);
    const payload = await response.json();
    if (!Array.isArray(payload)) throw new Error("A API retornou um catálogo de projetos inválido.");
    return payload.map((project) => normalizePublishedProject(project, baseUrl)).filter(Boolean);
  } finally {
    clearTimeout(timeout);
  }
}


export function getPublicApiBaseUrl(value = getApiBaseUrl()) {
  return value ? validateApiBaseUrl(value) : "";
}

export async function submitContactMessage(payload, baseUrl = getApiBaseUrl()) {
  if (!baseUrl) throw new Error("A origem da API de contato não está configurada.");
  const origin = validateApiBaseUrl(baseUrl);
  if (!payload || typeof payload !== "object" ||
      typeof payload.name !== "string" || !payload.name.trim() ||
      typeof payload.email !== "string" || !payload.email.trim() ||
      typeof payload.message !== "string" || payload.message.trim().length < 10 ||
      payload.privacy_consent !== true ||
      payload.privacy_notice_version !== "2026-11-28") {
    throw new Error("Os dados do formulário não atendem ao contrato de contato.");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${origin}/api/v1/contact`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`API de contato indisponível (HTTP ${response.status}).`);
    const result = await response.json();
    if (result?.status !== "received") throw new Error("A API retornou uma confirmação de contato inválida.");
    return result;
  } finally {
    clearTimeout(timeout);
  }
}


export function normalizePublishedProjectMedia(item, baseUrl) {
  const allowedTypes = ["image", "video", "model3d", "document", "archive"];
  const allowedRoles = ["cover", "gallery", "primary", "thumbnail", "attachment"];
  if (!item || typeof item !== "object" || !Number.isInteger(item.id) ||
      !allowedTypes.includes(item.media_type) || !allowedRoles.includes(item.role)) return null;
  const url = safeModelUrl(item.public_url, baseUrl);
  if (!url || !Number.isSafeInteger(item.size_bytes) || item.size_bytes < 1) return null;
  const thumbnail = item.thumbnail_url ? safeModelUrl(item.thumbnail_url, baseUrl) : null;
  return {
    id: item.id,
    mediaType: item.media_type,
    role: item.role,
    title: typeof item.title === "string" ? item.title : "",
    alt: typeof item.alt === "string" ? item.alt : "",
    description: typeof item.description === "string" ? item.description : "",
    url,
    thumbnail,
    contentType: typeof item.content_type === "string" ? item.content_type : "application/octet-stream",
    sizeBytes: item.size_bytes,
    checksumSha256: typeof item.checksum_sha256 === "string" ? item.checksum_sha256 : "",
  };
}

export async function fetchPublishedProjectMedia(slug, baseUrl = getApiBaseUrl()) {
  if (!baseUrl) return [];
  if (typeof slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return [];
  const origin = validateApiBaseUrl(baseUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${origin}/api/v1/projects/${encodeURIComponent(slug)}/media`, {
      method: "GET",
      headers: { Accept: "application/json" },
      signal: controller.signal,
    });
    if (response.status === 404) return [];
    if (!response.ok) throw new Error(`Mídia do projeto indisponível (HTTP ${response.status}).`);
    const payload = await response.json();
    if (!Array.isArray(payload)) throw new Error("A API retornou uma biblioteca de mídia inválida.");
    return payload.map((item) => normalizePublishedProjectMedia(item, origin)).filter(Boolean);
  } finally {
    clearTimeout(timeout);
  }
}
