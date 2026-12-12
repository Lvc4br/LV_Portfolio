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

  return {
    remoteId: project.id,
    slug: project.slug,
    apiTitle: project.title.trim(),
    apiDescription: typeof project.description === "string" ? project.description.trim() : "",
    apiCategory: typeof project.category === "string" ? project.category.trim() : "",
    apiImage: safeModelUrl(project.image_url, baseUrl),
    source: "backend",
  };
}

export function mergePublishedProjectMetadata(localProjects, remoteProjects) {
  const remoteBySlug = new Map(remoteProjects.map((project) => [project.slug, project]));
  return localProjects.map((project) => {
    const remote = remoteBySlug.get(project.id);
    if (!remote) return project;
    return {
      ...project,
      apiTitle: remote.apiTitle || null,
      apiDescription: remote.apiDescription || null,
      apiCategory: remote.apiCategory || null,
      apiImage: remote.apiImage || null,
      apiSource: "backend",
    };
  });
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
