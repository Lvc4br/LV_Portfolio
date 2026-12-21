const $ = (selector) => document.querySelector(selector);
const adminApiBaseUrl = String(window.LV_ADMIN_API_BASE_URL || "").replace(/\/+$/, "");
const adminUploadEnabled = window.LV_ADMIN_UPLOAD_ENABLED === true;
let accessToken = null;
let editorState = null;
let activeModelId = null;
let toastTimer = null;

const projectFields = [
  "slug", "title", "description", "category", "image_url", "published", "number", "area", "status",
  "image_alt", "disciplines", "specialties", "tools", "gallery", "case_study", "video", "code_sample",
  "visual", "visual_label", "gallery_label", "gallery_notice", "source_notice", "repository_url",
  "repository_label", "prototype_file", "model_url"
];
const modelFields = ["slug", "name", "description", "category", "thumbnail_url", "format", "tags", "viewer_config", "published"];
const messageStatusLabels = { new: "Nova", read: "Lida", replied: "Respondida", archived: "Arquivada" };
const processingStatusLabels = { pending: "Pendente", processing: "Processando", ready: "Pronto", failed: "Falhou", quarantined: "Em quarentena" };

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}
function formatApiError(detail, fallback = "Não foi possível concluir a operação.") {
  if (typeof detail === "string" && detail.trim()) return detail;
  if (Array.isArray(detail)) {
    const messages = detail.map((item) => {
      if (typeof item === "string") return item;
      if (!item || typeof item !== "object") return "";
      const location = Array.isArray(item.loc)
        ? item.loc.filter((part) => part !== "body").join(".")
        : "";
      const message = typeof item.msg === "string" ? item.msg : "Dados inválidos";
      return location ? `${location}: ${message}` : message;
    }).filter(Boolean);
    if (messages.length) return messages.join("; ");
  }
  if (detail && typeof detail === "object" && typeof detail.message === "string") {
    return detail.message;
  }
  return fallback;
}
function showToast(message, isError = false) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.toggle("is-error", isError);
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 4200);
}
function setStatus(message, isError = false) {
  const node = $("#app-status");
  node.textContent = message;
  node.classList.toggle("is-error", isError);
}
function showLogin(message = "") {
  accessToken = null;
  $("#dashboard-view").hidden = true;
  $("#login-view").hidden = false;
  $("#login-error").textContent = message;
  $("#login-error").hidden = !message;
  $("#password").value = "";
  $("#factor-code").value = "";
  $("#username").focus();
}
function showDashboard() {
  $("#login-view").hidden = true;
  $("#dashboard-view").hidden = false;
  switchView("overview");
}
async function api(path, options = {}) {
  if (!adminApiBaseUrl) throw new Error("API administrativa ainda não configurada.");
  if (!accessToken) throw new Error("Sessão encerrada. Entre novamente.");
  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${accessToken}`);
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(`${adminApiBaseUrl}/api/v1/admin${path}`, {
    ...options,
    headers,
    cache: "no-store",
    credentials: "same-origin"
  });
  if (response.status === 401) {
    showLogin("A sessão expirou ou foi revogada. Autentique-se novamente.");
    throw new Error("Sessão expirada.");
  }
  const text = await response.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = text; }
  }
  if (!response.ok) {
    const detail = data && typeof data === "object" ? data.detail : null;
    throw new Error(formatApiError(detail, `Falha HTTP ${response.status}`));
  }
  return data;
}
function projectPayload(source) {
  return Object.fromEntries(projectFields.map((key) => [key, source[key] ?? (
    ["disciplines", "specialties", "tools", "gallery", "case_study"].includes(key) ? [] :
    ["video", "code_sample"].includes(key) ? null :
    key === "published" ? false : ""
  )]));
}
function modelPayload(source) {
  return Object.fromEntries(modelFields.map((key) => [key, source[key] ?? (
    key === "tags" ? [] : key === "viewer_config" ? {} : key === "published" ? false : key === "format" ? "glb" : ""
  )]));
}
function switchView(view) {
  document.querySelectorAll(".tab").forEach((button) => {
    const active = button.dataset.view === view;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-current", active ? "page" : "false");
  });
  document.querySelectorAll(".view").forEach((section) => {
    section.hidden = section.id !== `view-${view}`;
  });
  const loaders = {
    overview: loadOverview,
    messages: loadMessages,
    projects: loadProjects,
    models: loadModels,
    audit: loadAudit
  };
  loaders[view]?.();
}
async function loadOverview() {
  setStatus("Atualizando indicadores…");
  const results = await Promise.allSettled([
    api("/messages/summary"), api("/projects"), api("/models")
  ]);
  const [summaryResult, projectsResult, modelsResult] = results;
  const summary = summaryResult.status === "fulfilled" ? summaryResult.value : null;
  const projects = projectsResult.status === "fulfilled" ? projectsResult.value : null;
  const models = modelsResult.status === "fulfilled" ? modelsResult.value : null;
  $("#metric-total").textContent = summary?.total ?? "—";
  $("#metric-new").textContent = summary?.new ?? "—";
  $("#metric-projects").textContent = projects?.length ?? "—";
  $("#metric-models").textContent = models?.length ?? "—";
  const serviceRows = [
    ["Caixa de entrada", summaryResult, summary ? `${summary.total ?? 0} registros` : ""],
    ["Catálogo", projectsResult, projects ? `${projects.length} projetos` : ""],
    ["Modelos 3D", modelsResult, models ? `${models.length} registros` : ""]
  ];
  $("#service-state").innerHTML = [
    '<div class="service-row"><span>Admin API</span><strong>Autenticada</strong></div>',
    ...serviceRows.map(([name, result, detail]) => {
      const value = result.status === "fulfilled" ? detail : `Indisponível: ${result.reason?.message || "falha na consulta"}`;
      return `<div class="service-row"><span>${escapeHtml(name)}</span><strong>${escapeHtml(value)}</strong></div>`;
    })
  ].join("");
  const failed = results.some((result) => result.status === "rejected");
  setStatus(failed
    ? "Painel conectado parcialmente. Verifique migrations pendentes, banco e serviços privados."
    : "Dados administrativos carregados.", failed);
}
async function loadMessages() {
  const list = $("#messages-list");
  list.innerHTML = '<p class="muted">Carregando mensagens…</p>';
  const params = new URLSearchParams({ limit: "50", offset: "0" });
  const status = $("#message-status").value;
  const search = $("#message-search").value.trim();
  if (status) params.set("status", status);
  if (search) params.set("search", search);
  try {
    const messages = await api(`/messages?${params}`);
    if (!messages.length) {
      list.innerHTML = '<div class="empty-state">Nenhuma mensagem encontrada para este filtro.</div>';
      setStatus("Inbox atualizada.");
      return;
    }
    list.innerHTML = messages.map((item) => `
      <article class="message-card">
        <div class="message-top"><div><span class="eyebrow">CONTATO #${item.id}</span><h3>${escapeHtml(item.name)}</h3><a href="mailto:${escapeHtml(item.email)}">${escapeHtml(item.email)}</a></div><span class="status-pill status-${escapeHtml(item.status)}">${escapeHtml(messageStatusLabels[item.status] || item.status)}</span></div>
        <p class="message-subject">${escapeHtml(item.subject || "Sem assunto")} · <time>${escapeHtml(new Date(item.created_at).toLocaleString("pt-BR"))}</time></p>
        <p class="message-body">${escapeHtml(item.message)}</p>
        <div class="card-actions">
          <label class="inline-label" for="status-${item.id}">Status</label>
          <select id="status-${item.id}" data-message-status="${item.id}">
            ${["new", "read", "replied", "archived"].map((value) => `<option value="${value}" ${value === item.status ? "selected" : ""}>${messageStatusLabels[value] || value}</option>`).join("")}
          </select>
          <button class="button button-quiet button-small" data-delete-message="${item.id}" type="button">Excluir com auditoria</button>
        </div>
      </article>`).join("");
    setStatus(`${messages.length} mensagem(ns) carregada(s).`);
  } catch (error) {
    list.innerHTML = `<div class="empty-state is-error">${escapeHtml(error.message)}</div>`;
    setStatus(error.message, true);
  }
}
async function updateMessageStatus(id, status) {
  try {
    await api(`/messages/${id}/status?${new URLSearchParams({ status })}`, { method: "PATCH" });
    showToast("Status da mensagem atualizado.");
    await loadMessages();
  } catch (error) { showToast(error.message, true); }
}
async function deleteMessage(id) {
  if (!window.confirm("Excluir permanentemente esta mensagem? A ação será registrada na auditoria.")) return;
  if (window.prompt('Digite APAGAR para confirmar a exclusão permanente:') !== "APAGAR") return;
  try {
    await api(`/messages/${id}`, { method: "DELETE", body: JSON.stringify({ confirm: true }) });
    showToast("Mensagem excluída e evento de auditoria registrado.");
    await loadMessages();
  } catch (error) { showToast(error.message, true); }
}
async function loadProjects() {
  const root = $("#projects-list");
  root.innerHTML = '<p class="muted">Carregando projetos…</p>';
  try {
    const items = await api("/projects");
    root.innerHTML = `<table><thead><tr><th>ID</th><th>Projeto</th><th>Área</th><th>Status</th><th>Publicado</th><th>Ações</th></tr></thead><tbody>${items.map((item) => `
      <tr><td>#${item.id}</td><td><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.slug)}</small></td><td>${escapeHtml(item.area)}</td><td>${escapeHtml(item.status)}</td><td>${item.published ? "Sim" : "Não"}</td><td><button class="button button-quiet button-small" data-edit-project="${item.id}">Editar JSON</button><button class="button button-quiet button-small" data-delete-project="${item.id}">Excluir</button></td></tr>`).join("")}</tbody></table>`;
    root.dataset.items = JSON.stringify(items);
    setStatus(`${items.length} projeto(s) carregado(s).`);
  } catch (error) {
    root.innerHTML = `<div class="empty-state is-error">${escapeHtml(error.message)}</div>`;
    setStatus(error.message, true);
  }
}
function openEditor(kind, item = null) {
  const isProject = kind === "project";
  const source = item ? (isProject ? projectPayload(item) : modelPayload(item)) : (
    isProject
      ? { slug: "", title: "", description: "", category: "", image_url: "", published: false, number: "", area: "code", status: "Unspecified", image_alt: "", disciplines: [], specialties: [], tools: [], gallery: [], case_study: [], video: null, code_sample: null, visual: "", visual_label: "", gallery_label: "", gallery_notice: "", source_notice: "", repository_url: "", repository_label: "", prototype_file: "", model_url: "" }
      : { slug: "", name: "", description: "", category: "", thumbnail_url: "", format: "glb", tags: [], viewer_config: {}, published: false }
  );
  editorState = { kind, id: item?.id ?? null };
  $("#editor-eyebrow").textContent = isProject ? "CATÁLOGO / PROJETOS" : "ASSETS / MODELOS 3D";
  $("#editor-title").textContent = item ? `Editar ${isProject ? "projeto" : "modelo"} #${item.id}` : `Novo ${isProject ? "projeto" : "modelo"}`;
  $("#json-editor").value = JSON.stringify(source, null, 2);
  $("#json-dialog").showModal();
}
async function saveEditor() {
  if (!editorState) return;
  let payload;
  try {
    payload = JSON.parse($("#json-editor").value);
    if (!payload || Array.isArray(payload) || typeof payload !== "object") throw new Error("O conteúdo precisa ser um objeto JSON.");
    payload = editorState.kind === "project" ? projectPayload(payload) : modelPayload(payload);
  } catch (error) {
    showToast(`JSON inválido: ${error.message}`, true);
    return;
  }
  const collection = editorState.kind === "project" ? "projects" : "models";
  const method = editorState.id ? "PUT" : "POST";
  const path = editorState.id ? `/${collection}/${editorState.id}` : `/${collection}`;
  try {
    await api(path, { method, body: JSON.stringify(payload) });
    $("#json-dialog").close();
    showToast("Registro salvo e auditado.");
    if (editorState.kind === "project") await loadProjects(); else await loadModels();
  } catch (error) { showToast(error.message, true); }
}
async function deleteProject(id) {
  if (!window.confirm("Excluir este projeto do catálogo administrativo?")) return;
  if (window.prompt('Digite APAGAR para confirmar:') !== "APAGAR") return;
  try {
    await api(`/projects/${id}`, { method: "DELETE" });
    showToast("Projeto excluído e auditado.");
    await loadProjects();
  } catch (error) { showToast(error.message, true); }
}
async function loadModels() {
  const root = $("#models-list");
  root.innerHTML = '<p class="muted">Carregando modelos…</p>';
  try {
    const items = await api("/models");
    root.innerHTML = `<table><thead><tr><th>ID</th><th>Modelo</th><th>Estado</th><th>Publicado</th><th>Ações</th></tr></thead><tbody>${items.map((item) => `
      <tr><td>#${item.id}</td><td><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.slug)}</small></td><td>${escapeHtml(processingStatusLabels[item.processing_status] || item.processing_status)}</td><td>${item.published ? "Sim" : "Não"}</td><td><button class="button button-quiet button-small" data-edit-model="${item.id}">Editar</button><button class="button button-quiet button-small" data-versions-model="${item.id}">Versões</button></td></tr>`).join("")}</tbody></table>`;
    root.dataset.items = JSON.stringify(items);
    setStatus(`${items.length} modelo(s) carregado(s).`);
  } catch (error) {
    root.innerHTML = `<div class="empty-state is-error">${escapeHtml(error.message)}</div>`;
    setStatus(error.message, true);
  }
}
async function openVersions(assetId) {
  activeModelId = assetId;
  $("#versions-title").textContent = `Versões do modelo #${assetId}`;
  $("#versions-list").innerHTML = '<p class="muted">Carregando versões…</p>';
  $("#versions-dialog").showModal();
  await loadVersions();
}
async function loadVersions() {
  try {
    const versions = await api(`/models/${activeModelId}/versions`);
    $("#versions-list").innerHTML = versions.length ? versions.map((version) => `
      <article class="version-row"><div><strong>v${version.version_number}</strong><small>${escapeHtml(processingStatusLabels[version.processing_status] || version.processing_status)} · ${version.size_bytes ? (version.size_bytes / 1024 / 1024).toFixed(2) + " MB" : "sem arquivo"} · ${version.is_active ? "ativa" : "inativa"}</small><code>${escapeHtml(version.checksum_sha256 || "SHA-256 pendente")}</code></div>${version.processing_status === "ready" && !version.is_active ? `<button class="button button-secondary button-small" data-activate-version="${version.id}">Ativar e publicar</button>` : ""}</article>`).join("") : '<div class="empty-state">Nenhuma versão criada.</div>';
  } catch (error) {
    $("#versions-list").innerHTML = `<div class="empty-state is-error">${escapeHtml(error.message)}</div>`;
  }
}
async function createAndUploadVersion() {
  if (!adminUploadEnabled) {
    showToast("Upload de GLB está desativado nesta hospedagem. Use o fluxo de armazenamento OCI quando estiver disponível.", true);
    return;
  }
  const file = $("#model-file").files[0];
  if (!file) { showToast("Selecione um arquivo GLB.", true); return; }
  if (!file.name.toLowerCase().endsWith(".glb")) { showToast("Somente arquivos .glb são aceitos.", true); return; }
  try {
    const version = await api(`/models/${activeModelId}/versions`, { method: "POST", body: JSON.stringify({ format: "glb" }) });
    const form = new FormData();
    form.append("file", file, file.name);
    await api(`/models/${activeModelId}/versions/${version.id}/upload`, { method: "PUT", body: form });
    $("#model-file").value = "";
    showToast("Versão enviada e validada no armazenamento privado.");
    await loadVersions();
    await loadModels();
  } catch (error) {
    showToast(`Envio não concluído: ${error.message}. A versão pode permanecer pendente; confira a lista antes de tentar novamente.`, true);
    await loadVersions();
  }
}
async function activateVersion(versionId) {
  if (!window.confirm("Publicar esta versão GLB? O arquivo será copiado para o bucket público após a verificação de integridade.")) return;
  try {
    await api(`/models/${activeModelId}/versions/${versionId}/activate`, { method: "POST" });
    showToast("Versão ativada e publicada.");
    await loadVersions();
    await loadModels();
  } catch (error) { showToast(error.message, true); }
}
async function loadAudit() {
  const root = $("#audit-list");
  root.innerHTML = '<p class="muted">Carregando eventos…</p>';
  try {
    const events = await api("/audit?limit=100&offset=0");
    root.innerHTML = events.length ? `<table><thead><tr><th>Data</th><th>Evento</th><th>Entidade</th><th>ID</th><th>Administrador</th><th>Resultado</th></tr></thead><tbody>${events.map((event) => `
      <tr><td>${escapeHtml(new Date(event.created_at).toLocaleString("pt-BR"))}</td><td><code>${escapeHtml(event.event_type)}</code></td><td>${escapeHtml(event.entity_type || "—")}</td><td>${escapeHtml(event.entity_id ?? "—")}</td><td>${escapeHtml(event.admin_subject || "—")}</td><td>${escapeHtml(event.outcome)}</td></tr>`).join("")}</tbody></table>` : '<div class="empty-state">Nenhum evento registrado.</div>';
  } catch (error) {
    root.innerHTML = `<div class="empty-state is-error">${escapeHtml(error.message)}</div>`;
  }
}
async function reconcileStorage() {
  $("#reconciliation-output").textContent = "Executando consulta somente leitura…";
  try {
    const result = await api("/storage/reconciliation");
    $("#reconciliation-output").textContent = JSON.stringify(result, null, 2);
  } catch (error) {
    $("#reconciliation-output").textContent = `Não foi possível consultar o armazenamento: ${error.message}`;
  }
}

// Fallback: garante o fluxo de primeiro acesso mesmo se o HTML estático vier de cache antigo.
if (!$("#start-mfa-enrollment")) {
  const loginCard = $(".login-card");
  if (loginCard) {
    const enrollment = document.createElement("details");
    enrollment.id = "mfa-enrollment";
    enrollment.className = "security-note";
    enrollment.innerHTML = `
      <summary>Primeiro acesso? Configurar Google Authenticator</summary>
      <p class="muted">Use seu usuário e senha acima. O cadastro só pode ser iniciado uma vez.</p>
      <button id="start-mfa-enrollment" class="button button-secondary" type="button">Iniciar configuração</button>
      <p id="mfa-enroll-error" class="error" role="alert" hidden></p>
      <section id="mfa-enroll-result" hidden>
        <p><strong>1. Cadastre esta chave manualmente no Google Authenticator</strong></p>
        <code id="mfa-secret" class="mfa-secret"></code>
        <button id="copy-mfa-secret" class="button button-quiet" type="button">Copiar chave</button>
        <p class="muted">No Google Authenticator: + → inserir chave de configuração. Nome: LV Digital Works.</p>
        <p><strong>2. Guarde os códigos de recuperação offline. Eles aparecem apenas uma vez.</strong></p>
        <pre id="mfa-recovery-codes"></pre>
        <button id="copy-mfa-recovery" class="button button-quiet" type="button">Copiar códigos</button>
        <form id="activate-mfa-form">
          <label for="mfa-activation-code">3. Código atual do autenticador</label>
          <input id="mfa-activation-code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" minlength="6" maxlength="6" required>
          <button class="button button-primary" type="submit">Confirmar e ativar MFA</button>
        </form>
      </section>`;
    loginCard.insertBefore(enrollment, $(".security-note"));
  }
}
$("#factor-type").addEventListener("change", () => {
  const isTotp = $("#factor-type").value === "totp";
  $("#factor-code").inputMode = isTotp ? "numeric" : "text";
  $("#factor-code").autocomplete = isTotp ? "one-time-code" : "off";
});
$("#start-mfa-enrollment").addEventListener("click", async () => {
  const errorNode = $("#mfa-enroll-error");
  const button = $("#start-mfa-enrollment");
  errorNode.hidden = true;
  button.disabled = true;
  try {
    if (!adminApiBaseUrl) throw new Error("API administrativa ainda não configurada.");
    const username = $("#username").value.trim();
    const password = $("#password").value;
    if (!username || !password) {
      throw new Error("Preencha o usuário administrativo e a senha antes de iniciar o cadastro.");
    }
    const form = new URLSearchParams({ username, password });
    const response = await fetch(`${adminApiBaseUrl}/api/v1/admin/mfa/enroll`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
      cache: "no-store",
      credentials: "same-origin"
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(formatApiError(data.detail, "Não foi possível iniciar o cadastro MFA."));
    $("#mfa-secret").textContent = data.secret;
    $("#mfa-recovery-codes").textContent = (data.recovery_codes || []).join("\\n");
    $("#mfa-enroll-result").hidden = false;
    button.hidden = true;
  } catch (error) {
    errorNode.textContent = error.message;
    errorNode.hidden = false;
  } finally {
    button.disabled = false;
  }
});
$("#copy-mfa-secret").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("#mfa-secret").textContent); showToast("Chave copiada."); }
  catch { showToast("Não foi possível copiar automaticamente. Selecione e copie a chave.", true); }
});
$("#copy-mfa-recovery").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("#mfa-recovery-codes").textContent); showToast("Códigos copiados."); }
  catch { showToast("Não foi possível copiar automaticamente. Selecione e copie os códigos.", true); }
});
$("#activate-mfa-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = event.currentTarget.querySelector("button[type=submit]");
  button.disabled = true;
  try {
    const form = new URLSearchParams({
      username: $("#username").value.trim(),
      password: $("#password").value,
      totp_code: $("#mfa-activation-code").value.trim()
    });
    const response = await fetch(`${adminApiBaseUrl}/api/v1/admin/mfa/activate`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
      cache: "no-store",
      credentials: "same-origin"
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(formatApiError(data.detail, "Não foi possível ativar o MFA."));
    $("#mfa-enrollment").open = false;
    $("#mfa-enroll-result").hidden = true;
    $("#mfa-enrollment").querySelector("summary").textContent = "Google Authenticator configurado";
    $("#login-error").textContent = "MFA ativado. Agora entre usando sua senha e o código do autenticador.";
    $("#login-error").hidden = false;
    $("#factor-code").focus();
  } catch (error) {
    $("#mfa-enroll-error").textContent = error.message;
    $("#mfa-enroll-error").hidden = false;
  } finally {
    button.disabled = false;
  }
});
$("#login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = new URLSearchParams();
  form.set("grant_type", "password");
  form.set("username", $("#username").value.trim());
  form.set("password", $("#password").value);
  const factor = $("#factor-code").value.trim();
  if ($("#factor-type").value === "totp") form.set("totp_code", factor);
  else form.set("recovery_code", factor);
  const button = event.currentTarget.querySelector("button[type=submit]");
  button.disabled = true;
  $("#login-error").hidden = true;
  try {
    if (!adminApiBaseUrl) throw new Error("API administrativa ainda não configurada.");
    const response = await fetch(`${adminApiBaseUrl}/api/v1/admin/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
      cache: "no-store",
      credentials: "same-origin"
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.access_token) throw new Error(formatApiError(data.detail, "Não foi possível autenticar. Confira usuário, senha e segundo fator."));
    accessToken = data.access_token;
    showDashboard();
  } catch (error) {
    $("#login-error").textContent = error.message;
    $("#login-error").hidden = false;
  } finally {
    button.disabled = false;
  }
});
$("#logout-button").addEventListener("click", async () => {
  let serverRevoked = false;
  try {
    await api("/logout", { method: "POST" });
    serverRevoked = true;
  } catch {
    // The local bearer token is discarded even when the private API cannot confirm revocation.
  }
  showLogin(serverRevoked
    ? "Sessão encerrada e revogada no servidor."
    : "Token local descartado, mas a revogação no servidor não foi confirmada. A sessão expira automaticamente.");
});
document.querySelectorAll(".tab").forEach((button) => button.addEventListener("click", () => switchView(button.dataset.view)));
$("#message-status").addEventListener("change", loadMessages);
$("#refresh-messages").addEventListener("click", loadMessages);
$("#message-search").addEventListener("keydown", (event) => { if (event.key === "Enter") loadMessages(); });
$("#messages-list").addEventListener("change", (event) => {
  const id = event.target.dataset.messageStatus;
  if (id) updateMessageStatus(id, event.target.value);
});
$("#messages-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-delete-message]");
  if (button) deleteMessage(button.dataset.deleteMessage);
});
$("#new-project").addEventListener("click", () => openEditor("project"));
$("#new-model").addEventListener("click", () => openEditor("model"));
$("#projects-list").addEventListener("click", (event) => {
  const root = $("#projects-list");
  const items = JSON.parse(root.dataset.items || "[]");
  const edit = event.target.closest("[data-edit-project]");
  const remove = event.target.closest("[data-delete-project]");
  if (edit) openEditor("project", items.find((item) => item.id === Number(edit.dataset.editProject)));
  if (remove) deleteProject(remove.dataset.deleteProject);
});
$("#models-list").addEventListener("click", (event) => {
  const root = $("#models-list");
  const items = JSON.parse(root.dataset.items || "[]");
  const edit = event.target.closest("[data-edit-model]");
  const versions = event.target.closest("[data-versions-model]");
  if (edit) openEditor("model", items.find((item) => item.id === Number(edit.dataset.editModel)));
  if (versions) openVersions(Number(versions.dataset.versionsModel));
});
$("#save-json").addEventListener("click", saveEditor);
$("#versions-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-activate-version]");
  if (button) activateVersion(Number(button.dataset.activateVersion));
});
$("#create-version").addEventListener("click", createAndUploadVersion);
$("#reconcile-storage").addEventListener("click", reconcileStorage);
$("#refresh-audit").addEventListener("click", loadAudit);
if (!adminUploadEnabled) {
  $("#model-file").disabled = true;
  $("#create-version").disabled = true;
  $("#create-version").title = "Upload GLB indisponível nesta hospedagem.";
  const uploadNotice = document.createElement("p");
  uploadNotice.className = "muted";
  uploadNotice.textContent = "Upload de GLB desativado nesta hospedagem: funções serverless têm limite de corpo menor que os modelos aceitos. O fluxo será reativado após integração de upload direto com OCI.";
  $(".upload-box").append(uploadNotice);
}
window.addEventListener("pagehide", () => { accessToken = null; });
window.addEventListener("pageshow", (event) => {
  if (event.persisted) showLogin("Sessão local encerrada. Autentique-se novamente.");
});
showLogin();
