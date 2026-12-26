const $ = (selector) => document.querySelector(selector);
const adminApiBaseUrl = String(window.LV_ADMIN_API_BASE_URL || "").replace(/\/+$/, "");
const adminUploadEnabled = window.LV_ADMIN_UPLOAD_ENABLED === true;
const uploadMode = String(window.LV_ADMIN_UPLOAD_MODE || "disabled");
const modelUploadEnabled = window.LV_ADMIN_MODEL_UPLOAD_ENABLED === true;
let accessToken = null;
let adminUsername = "";
let editorState = null;
let activeModelId = null;
let toastTimer = null;
let pendingCatalogImport = [];
let pendingCatalogPublish = [];

const projectFields = [
  "slug", "title", "description", "category", "image_url", "published", "featured", "featured_order", "number", "area", "status",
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
function showToast(message, isError = false) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.toggle("is-error", isError);
  toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 4200);
}
function formatApiError(detail, fallback) {
  if (Array.isArray(detail)) {
    const fields = { username: "usuário administrativo", password: "senha", totp_code: "código autenticador" };
    const messages = detail.map((item) => {
      if (!item || typeof item !== "object") return String(item);
      const location = Array.isArray(item.loc) ? item.loc.at(-1) : "";
      const field = fields[location] || location;
      const message = String(item.msg || "valor inválido").replace(/^Field required$/i, "campo obrigatório");
      return field ? `${field}: ${message}` : message;
    });
    return [...new Set(messages)].join("; ") || fallback;
  }
  if (detail && typeof detail === "object") {
    return String(detail.message || detail.msg || fallback);
  }
  return typeof detail === "string" && detail.trim() ? detail : fallback;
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

function base64urlToBuffer(value) {
  const normalized = String(value).replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(normalized + "=".repeat((4 - normalized.length % 4) % 4));
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes.buffer;
}
function bufferToBase64url(value) {
  const bytes = new Uint8Array(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function preparePublicKeyOptions(options) {
  const prepared = { ...options, challenge: base64urlToBuffer(options.challenge) };
  if (options.user?.id) prepared.user = { ...options.user, id: base64urlToBuffer(options.user.id) };
  for (const key of ["allowCredentials", "excludeCredentials"]) {
    if (Array.isArray(options[key])) prepared[key] = options[key].map((item) => ({ ...item, id: base64urlToBuffer(item.id) }));
  }
  return prepared;
}
function credentialToJSON(credential) {
  const response = credential.response;
  const result = {
    id: credential.id,
    rawId: bufferToBase64url(credential.rawId),
    type: credential.type,
    authenticatorAttachment: credential.authenticatorAttachment || null,
    clientExtensionResults: credential.getClientExtensionResults?.() || {},
    response: { clientDataJSON: bufferToBase64url(response.clientDataJSON) }
  };
  if (response.attestationObject) {
    result.response.attestationObject = bufferToBase64url(response.attestationObject);
    result.response.transports = response.getTransports?.() || [];
  } else {
    result.response.authenticatorData = bufferToBase64url(response.authenticatorData);
    result.response.signature = bufferToBase64url(response.signature);
    result.response.userHandle = response.userHandle ? bufferToBase64url(response.userHandle) : null;
  }
  return result;
}
async function publicApi(path, body) {
  if (!adminApiBaseUrl) throw new Error("API administrativa ainda não configurada.");
  const response = await fetch(`${adminApiBaseUrl}/api/v1/admin${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body || {}),
    cache: "no-store",
    credentials: "same-origin"
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(formatApiError(data.detail, "Não foi possível autenticar com Passkey."));
  return data;
}
async function loginWithPasskey() {
  const button = $("#passkey-login");
  button.disabled = true;
  $("#login-error").hidden = true;
  try {
    if (!window.PublicKeyCredential || !navigator.credentials?.get) {
      throw new Error("Este navegador não oferece suporte a Passkeys.");
    }
    const start = await publicApi("/passkeys/authentication/options");
    const credential = await navigator.credentials.get({ publicKey: preparePublicKeyOptions(start.options) });
    if (!credential) throw new Error("Autenticação cancelada.");
    const result = await publicApi("/passkeys/authentication/verify", credentialToJSON(credential));
    if (!result.access_token) throw new Error("Resposta de autenticação inválida.");
    accessToken = result.access_token;
    adminUsername = result.administrator || "";
    showDashboard();
  } catch (error) {
    $("#login-error").textContent = explainPasskeyError(error, "login");
    $("#login-error").hidden = false;
  } finally {
    button.disabled = false;
  }
}
async function loadSecurity() {
  const passkeyRoot = $("#passkeys-list");
  const sessionRoot = $("#sessions-list");
  passkeyRoot.innerHTML = '<p class="muted">Carregando Passkeys…</p>';
  sessionRoot.innerHTML = '<p class="muted">Carregando sessões…</p>';
  const results = await Promise.allSettled([api("/passkeys"), api("/sessions")]);
  if (results[0].status === "fulfilled") {
    const items = results[0].value;
    passkeyRoot.innerHTML = items.length ? items.map((item) => `
      <article class="security-device">
        <div><strong>${escapeHtml(item.label)}</strong><small>${escapeHtml(item.device_type)} · ${item.backed_up ? "sincronizável/backup" : "dispositivo individual"}</small><small>Registrada: ${escapeHtml(new Date(item.created_at).toLocaleString("pt-BR"))}</small><small>Último uso: ${item.last_used_at ? escapeHtml(new Date(item.last_used_at).toLocaleString("pt-BR")) : "Ainda não utilizada"}</small></div>
        <div class="security-actions"><button class="button button-quiet button-small" data-rename-passkey="${item.id}" type="button">Renomear</button><button class="button button-quiet button-small" data-revoke-passkey="${item.id}" type="button">Remover</button></div>
      </article>`).join("") : '<div class="empty-state">Nenhuma Passkey registrada. Cadastre um dispositivo após confirmar sua senha e o Authenticator.</div>';
  } else passkeyRoot.innerHTML = `<div class="empty-state is-error">${escapeHtml(results[0].reason?.message || "Falha ao carregar Passkeys.")}</div>`;
  if (results[1].status === "fulfilled") {
    const items = results[1].value;
    sessionRoot.innerHTML = items.length ? items.map((item) => `
      <article class="security-device">
        <div><strong>${item.is_current ? "Esta sessão" : "Sessão"} · ${escapeHtml(item.auth_method === "passkey" ? "Passkey" : "Senha + MFA")}</strong><small>${escapeHtml(item.user_agent || "Navegador não identificado")}</small><small>Criada: ${escapeHtml(new Date(item.created_at).toLocaleString("pt-BR"))}</small><small>Última atividade: ${escapeHtml(new Date(item.last_seen_at).toLocaleString("pt-BR"))} · Expira: ${escapeHtml(new Date(item.expires_at).toLocaleString("pt-BR"))}</small><small>Estado: ${item.revoked_at ? "Encerrada" : new Date(item.expires_at).getTime() <= Date.now() ? "Expirada" : "Ativa"}</small></div>
        ${!item.revoked_at && new Date(item.expires_at).getTime() > Date.now() ? `<button class="button button-quiet button-small" data-revoke-session="${item.id}" data-current="${item.is_current}" type="button">Encerrar</button>` : ""}
      </article>`).join("") : '<div class="empty-state">Nenhuma sessão registrada.</div>';
  } else sessionRoot.innerHTML = `<div class="empty-state is-error">${escapeHtml(results[1].reason?.message || "Falha ao carregar sessões.")}</div>`;
}
function explainPasskeyError(error, operation = "login") {
  const message = String(error?.message || "");
  if (error?.name === "NotAllowedError") return operation === "registration"
    ? "O cadastro foi cancelado ou expirou. Mantenha o celular desbloqueado e conclua a confirmação biométrica/PIN dentro do prazo."
    : "A autenticação foi cancelada ou expirou. Tente novamente e confirme com a biometria/PIN do dispositivo.";
  if (error?.name === "NotSupportedError") return "Este dispositivo não oferece um autenticador compatível com Passkeys. Verifique o bloqueio de tela e o gerenciador de senhas do sistema.";
  if (error?.name === "SecurityError") return "O navegador bloqueou o WebAuthn por segurança. Acesse o painel pelo endereço HTTPS oficial, sem modo incorporado.";
  if (/Reautenticação inválida/i.test(message)) return "A confirmação expirou ou o código já foi usado. Informe sua senha e um NOVO código do Google Authenticator, diferente do usado no login.";
  if (/Passkey inválida ou expirada/i.test(message)) return "A solicitação de segurança expirou. Recarregue o painel e tente novamente.";
  return message || "Não foi possível concluir a operação com Passkey.";
}

async function registerPasskey(event) {
  event.preventDefault();
  const button = $("#register-passkey");
  button.disabled = true;
  try {
    if (!window.isSecureContext) throw new Error("Passkeys exigem uma conexão segura HTTPS.");
    if (!window.PublicKeyCredential || !navigator.credentials?.create) throw new Error("Este navegador não oferece suporte a Passkeys.");
    const form = {
      username: adminUsername,
      password: $("#passkey-password").value,
      totp_code: $("#passkey-totp").value.trim(),
      label: $("#passkey-label").value.trim()
    };
    if (!form.password || !/^\\d{6}$/.test(form.totp_code) || !form.label) {
      throw new Error("Preencha o nome do dispositivo, sua senha e um código atual de 6 dígitos do Authenticator.");
    }
    const start = await api("/passkeys/registration/options", { method: "POST", body: JSON.stringify(form) });
    const publicKey = preparePublicKeyOptions(start.options);
    publicKey.timeout = Math.min(Number(publicKey.timeout) || 120000, 120000);
    const credential = await navigator.credentials.create({ publicKey });
    if (!credential) throw new Error("Registro cancelado.");
    await api("/passkeys/registration/verify", {
      method: "POST",
      body: JSON.stringify({ credential: credentialToJSON(credential), label: form.label })
    });
    $("#passkey-password").value = "";
    $("#passkey-totp").value = "";
    $("#passkey-label").value = "";
    showToast("Passkey registrada neste dispositivo.");
    await loadSecurity();
  } catch (error) { showToast(explainPasskeyError(error, "registration"), true); }
  finally { button.disabled = false; }
}
async function removePasskey(id) {
  if (!window.confirm("Remover esta Passkey? O dispositivo deixará de poder entrar com ela.")) return;
  const password = $("#passkey-password").value;
  const totp_code = $("#passkey-totp").value.trim();
  if (!password || !/^\d{6}$/.test(totp_code)) {
    showToast("Informe novamente sua senha e o código atual do Authenticator no formulário de segurança.", true);
    return;
  }
  try {
    await api(`/passkeys/${id}`, { method: "DELETE", body: JSON.stringify({ username: adminUsername, password, totp_code }) });
    $("#passkey-password").value = "";
    $("#passkey-totp").value = "";
    showToast("Passkey removida.");
    await loadSecurity();
  } catch (error) { showToast(error.message, true); }
}
async function renamePasskey(id) {
  const label = window.prompt("Novo nome para este dispositivo:");
  if (!label?.trim()) return;
  try {
    await api(`/passkeys/${id}`, { method: "PATCH", body: JSON.stringify({ label: label.trim() }) });
    showToast("Dispositivo renomeado.");
    await loadSecurity();
  } catch (error) { showToast(error.message, true); }
}
async function revokeSession(id, isCurrent) {
  if (!window.confirm(isCurrent ? "Encerrar esta sessão? Você precisará entrar novamente." : "Encerrar esta sessão neste dispositivo?")) return;
  try {
    await api(`/sessions/${id}`, { method: "DELETE" });
    if (isCurrent) { showLogin("Esta sessão foi revogada."); return; }
    showToast("Sessão revogada no servidor.");
    await loadSecurity();
  } catch (error) { showToast(error.message, true); }
}
async function revokeOtherSessions() {
  if (!window.confirm("Encerrar todas as outras sessões e manter somente esta?")) return;
  try {
    const result = await api("/sessions/revoke-others", { method: "POST" });
    showToast(`${result.count} sessão(ões) encerrada(s).`);
    await loadSecurity();
  } catch (error) { showToast(error.message, true); }
}

function projectPayload(source) {
  return Object.fromEntries(projectFields.map((key) => [key, source[key] ?? (
    ["disciplines", "specialties", "tools", "gallery", "case_study"].includes(key) ? [] :
    ["video", "code_sample"].includes(key) ? null :
    key === "published" || key === "featured" ? false :
    key === "featured_order" ? 0 : ""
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
    audit: loadAudit,
    security: loadSecurity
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
function renderCatalogImportPreview(summary) {
  const panel = $("#catalog-import-preview");
  panel.hidden = false;
  panel.innerHTML = `
    <div class="panel-heading"><div><p class="eyebrow">IMPORTAÇÃO / PRÉVIA</p><h3>Reconciliação do catálogo</h3></div><button class="button button-quiet button-small" type="button" data-catalog-import-cancel>Fechar</button></div>
    <div class="metric-grid catalog-import-metrics">
      <article class="metric-card"><span>Novos</span><strong>${summary.created}</strong><small>Serão cadastrados como rascunho</small></article>
      <article class="metric-card"><span>Já existentes</span><strong>${summary.existing}</strong><small>Dados e mídias serão preservados</small></article>
      <article class="metric-card"><span>Ativação</span><strong>${summary.publish}</strong><small>Projetos já presentes no portfólio público</small></article>
      <article class="metric-card"><span>Inválidos</span><strong>${summary.invalid}</strong><small>Não serão importados</small></article>
    </div>
    <p class="muted">A confirmação ativa somente os projetos existentes cujos slugs aparecem neste catálogo editorial. Seus textos, mídias e status editorial são preservados. Novos projetos continuam como rascunho; registros que não constam no catálogo não são alterados.</p>
    ${summary.errors.length ? `<ul class="import-errors">${summary.errors.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : ""}
    ${pendingCatalogImport.length || pendingCatalogPublish.length ? '<button class="button button-primary" type="button" data-catalog-import-confirm>Sincronizar projetos existentes e importar novos rascunhos</button>' : '<p class="muted">O catálogo já está sincronizado; nenhuma alteração necessária.</p>'}
  `;
}

async function previewCatalogImport(file) {
  pendingCatalogImport = [];
  pendingCatalogPublish = [];
  if (!file) return;
  if (file.size > 2 * 1024 * 1024) throw new Error("O arquivo de catálogo excede o limite de 2 MB.");
  const document = JSON.parse(await file.text());
  if (document?.schema_version !== 1 || !Array.isArray(document.projects) || document.projects.length > 200) {
    throw new Error("Formato de catálogo inválido ou quantidade de projetos acima do limite.");
  }
  const existing = await api("/projects");
  const existingBySlug = new Map(existing.map((item) => [item.slug, item]));
  const incomingSlugs = new Set();
  const errors = [];
  let alreadyExists = 0;
  let invalid = 0;
  for (const [index, source] of document.projects.entries()) {
    const label = String(source?.slug || `registro ${index + 1}`);
    if (!source || typeof source !== "object" || Array.isArray(source) ||
        typeof source.slug !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(source.slug) ||
        typeof source.title !== "string" || !source.title.trim() ||
        typeof source.description !== "string" || !source.description.trim()) {
      invalid += 1;
      errors.push(`${label}: campos obrigatórios ou slug inválidos.`);
      continue;
    }
    if (incomingSlugs.has(source.slug)) {
      invalid += 1;
      errors.push(`${label}: slug duplicado no arquivo.`);
      continue;
    }
    incomingSlugs.add(source.slug);
    const existingProject = existingBySlug.get(source.slug);
    if (existingProject) {
      alreadyExists += 1;
      if (existingProject.published !== true) {
        pendingCatalogPublish.push({
          id: existingProject.id,
          payload: { ...projectPayload(existingProject), published: true },
          slug: existingProject.slug,
        });
      }
      continue;
    }
    const payload = projectPayload({ ...source, published: false });
    pendingCatalogImport.push(payload);
  }
  renderCatalogImportPreview({
    created: pendingCatalogImport.length,
    existing: alreadyExists,
    publish: pendingCatalogPublish.length,
    invalid,
    errors,
  });
}

async function executeCatalogImport() {
  const button = $("[data-catalog-import-confirm]");
  if ((!pendingCatalogImport.length && !pendingCatalogPublish.length) || !button) return;
  button.disabled = true;
  const createBatch = [...pendingCatalogImport];
  const publishBatch = [...pendingCatalogPublish];
  let created = 0;
  let published = 0;
  const failures = [];
  for (const item of publishBatch) {
    try {
      await api(`/projects/${item.id}`, { method: "PUT", body: JSON.stringify(item.payload) });
      published += 1;
    } catch (error) {
      failures.push(`${item.slug} (publicação): ${error.message}`);
    }
  }
  for (const project of createBatch) {
    try {
      await api("/projects", { method: "POST", body: JSON.stringify({ ...project, published: false }) });
      created += 1;
    } catch (error) {
      failures.push(`${project.slug} (importação): ${error.message}`);
    }
  }
  pendingCatalogImport = [];
  pendingCatalogPublish = [];
  const panel = $("#catalog-import-preview");
  panel.innerHTML = `
    <div class="panel-heading"><div><p class="eyebrow">IMPORTAÇÃO / RESULTADO</p><h3>Processamento concluído</h3></div></div>
    <p><strong>${published} projeto(s) existente(s)</strong> ativado(s) e <strong>${created} novo(s)</strong> cadastrado(s) como rascunho.</p>
    ${failures.length ? `<ul class="import-errors">${failures.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul>` : '<p class="muted">Catálogo sincronizado sem sobrescrever conteúdo editorial ou mídias.</p>'}
  `;
  showToast(failures.length ? `Sincronização parcial: ${published} ativado(s), ${created} importado(s).` : `Catálogo sincronizado: ${published} projeto(s) ativado(s), ${created} novo(s) rascunho(s).`, failures.length > 0);
  await loadProjects();
}

function renderProjects(items) {
  const root = $("#projects-list");
  const query = $("#project-search").value.trim().toLocaleLowerCase("pt-BR");
  const publication = $("#project-publication").value;
  const filtered = items.filter((item) => {
    const searchable = [item.title, item.slug, item.area, item.status, item.category]
      .filter(Boolean).join(" ").toLocaleLowerCase("pt-BR");
    const matchesQuery = !query || searchable.includes(query);
    const matchesPublication = !publication || (publication === "published" ? item.published === true : item.published !== true);
    return matchesQuery && matchesPublication;
  });
  root.innerHTML = filtered.length ? `<table><thead><tr><th>ID</th><th>Projeto</th><th>Área</th><th>Status</th><th>Publicado</th><th>Destaque</th><th>Ações</th></tr></thead><tbody>${filtered.map((item) => `
    <tr><td>#${item.id}</td><td><strong>${escapeHtml(item.title)}</strong><small>${escapeHtml(item.slug)}</small></td><td>${escapeHtml(item.area)}</td><td>${escapeHtml(item.status)}</td><td>${item.published ? "Sim" : "Não"}</td><td>${item.featured ? `Sim · ${Number(item.featured_order || 0)}` : "—"}</td><td><button class="button button-quiet button-small" data-edit-project="${item.id}">Editar</button><button class="button button-quiet button-small" data-delete-project="${item.id}">Excluir</button></td></tr>`).join("")}</tbody></table>`
    : '<div class="empty-state">Nenhum projeto corresponde aos filtros atuais.</div>';
  setStatus(`${filtered.length} de ${items.length} projeto(s) exibido(s).`);
}
async function loadProjects() {
  const root = $("#projects-list");
  root.innerHTML = '<p class="muted">Carregando projetos…</p>';
  try {
    const items = await api("/projects");
    root.dataset.items = JSON.stringify(items);
    renderProjects(items);
  } catch (error) {
    root.innerHTML = `<div class="empty-state is-error">${escapeHtml(error.message)}</div>`;
    setStatus(error.message, true);
  }
}
function openEditor(kind, item = null) {
  const isProject = kind === "project";
  const source = item ? (isProject ? projectPayload(item) : modelPayload(item)) : (
    isProject
      ? { slug: "", title: "", description: "", category: "", image_url: "", published: false, featured: false, featured_order: 0, number: "", area: "code", status: "Unspecified", image_alt: "", disciplines: [], specialties: [], tools: [], gallery: [], case_study: [], video: null, code_sample: null, visual: "", visual_label: "", gallery_label: "", gallery_notice: "", source_notice: "", repository_url: "", repository_label: "", prototype_file: "", model_url: "" }
      : { slug: "", name: "", description: "", category: "", thumbnail_url: "", format: "glb", tags: [], viewer_config: {}, published: false }
  );
  editorState = { kind, id: item?.id ?? null };
  if (isProject) {
    $("#project-editor-title").textContent = item ? `Editar projeto #${item.id}` : "Novo projeto";
    document.querySelectorAll("[data-project-field]").forEach((field) => {
      const key = field.dataset.projectField;
      const value = source[key];
      if (field.type === "checkbox") field.checked = value === true;
      else if (["disciplines", "specialties", "tools"].includes(key)) field.value = Array.isArray(value) ? value.join("\\n") : "";
      else if (["gallery", "case_study", "video", "code_sample"].includes(key)) field.value = JSON.stringify(value ?? (["gallery", "case_study"].includes(key) ? [] : null), null, 2);
      else field.value = value ?? "";
    });
    $("#project-dialog").showModal();
    if (item?.id) loadProjectAssets();
    else $("#project-assets-list").innerHTML = '<p class="muted">Salve o projeto antes de enviar arquivos.</p>';
    return;
  }
  $("#editor-eyebrow").textContent = "ASSETS / MODELOS 3D";
  $("#editor-title").textContent = item ? `Editar modelo #${item.id}` : "Novo modelo";
  $("#json-editor").value = JSON.stringify(source, null, 2);
  $("#json-dialog").showModal();
}

async function loadProjectAssets() {
  const root = $("#project-assets-list");
  if (!root || !editorState?.id) return;
  root.innerHTML = '<p class="muted">Carregando biblioteca…</p>';
  try {
    const items = await api(`/projects/${editorState.id}/assets`);
    root.innerHTML = items.length ? items.map((item) => `
      <article class="project-asset-row">
        <div><strong>${escapeHtml(item.title || item.extension)}</strong><small>${escapeHtml(item.media_type)} · ${Math.ceil(item.size_bytes / 1024)} KB · ${escapeHtml(item.status)} · ID #${item.id}</small></div>
        <div class="project-asset-actions">
          ${item.status === "ready" ? `<button class="button button-quiet button-small" data-publish-project-asset="${item.id}">Publicar arquivo</button>` : item.status === "published" ? '<span class="muted">Publicado</span>' : item.status === "failed" ? '<span class="muted">Falha · limpeza pendente</span>' : '<span class="muted">Pendente</span>'}
          <button class="button button-quiet button-small" data-delete-project-asset="${item.id}">Excluir</button>
        </div>
      </article>`).join("") : '<p class="muted">Nenhum arquivo adicional enviado.</p>';
  } catch (error) { root.innerHTML = `<p class="muted">${escapeHtml(error.message)}</p>`; }
}
async function uploadToVercelBlob(file, intent, onProgress = () => {}) {
  const requestHeaders = (extra = {}) => ({
    "x-vercel-blob-store-id": intent.store_id,
    "x-vercel-blob-access": intent.access,
    "x-content-type": intent.content_type,
    "x-api-version": "13",
    "x-api-blob-request-id": crypto.randomUUID(),
    "x-api-blob-request-attempt": "0",
    ...extra
  });
  const readResponse = async (response) => {
    if (response.ok) return response.json();
    const detail = await response.text().catch(() => "");
    throw new Error(detail || `Falha no armazenamento Blob (HTTP ${response.status}).`);
  };

  if (file.size <= 100 * 1024 * 1024) {
    const response = await fetch(intent.upload_url, {
      method: "PUT",
      headers: requestHeaders(),
      body: file
    });
    return readResponse(response);
  }

  const multipartUrl = new URL(intent.upload_url);
  multipartUrl.pathname = "/api/blob/mpu";
  const createResponse = await fetch(multipartUrl, {
    method: "POST",
    headers: requestHeaders({"x-mpu-action": "create"})
  });
  const created = await readResponse(createResponse);
  const partSize = 8 * 1024 * 1024;
  const parts = [];
  let uploadedBytes = 0;

  for (let batchStart = 0; batchStart < file.size; batchStart += partSize * 6) {
    const tasks = [];
    for (let offset = 0; offset < 6; offset += 1) {
      const start = batchStart + offset * partSize;
      if (start >= file.size) break;
      const end = Math.min(start + partSize, file.size);
      const partNumber = Math.floor(start / partSize) + 1;
      tasks.push((async () => {
        const response = await fetch(multipartUrl, {
          method: "POST",
          headers: requestHeaders({
            "x-mpu-action": "upload",
            "x-mpu-key": encodeURIComponent(created.key),
            "x-mpu-upload-id": created.uploadId,
            "x-mpu-part-number": String(partNumber)
          }),
          body: file.slice(start, end)
        });
        const result = await readResponse(response);
        uploadedBytes += end - start;
        onProgress(uploadedBytes, file.size);
        return {partNumber, etag: result.etag};
      })());
    }
    parts.push(...await Promise.all(tasks));
  }

  parts.sort((a, b) => a.partNumber - b.partNumber);
  const completeResponse = await fetch(multipartUrl, {
    method: "POST",
    headers: requestHeaders({
      "content-type": "application/json",
      "x-mpu-action": "complete",
      "x-mpu-key": encodeURIComponent(created.key),
      "x-mpu-upload-id": created.uploadId
    }),
    body: JSON.stringify(parts)
  });
  return readResponse(completeResponse);
}

async function uploadProjectAsset() {
  if (!editorState || editorState.kind !== "project" || !editorState.id) { showToast("Salve o projeto antes de enviar arquivos.", true); return; }
  if (!adminUploadEnabled) { showToast("Biblioteca de mídia indisponível: armazenamento ou migração do banco pendente.", true); return; }
  const file = $("#project-asset-file").files?.[0], mediaType = $("#project-asset-type").value;
  let role = $("#project-asset-role").value;
  if (mediaType === "image" && ["primary", "attachment"].includes(role)) role = "gallery";
  if (["document", "archive"].includes(mediaType)) role = "attachment";
  if (["video", "model3d"].includes(mediaType) && ["cover", "gallery", "thumbnail"].includes(role)) role = "primary";
  const alt = $("#project-asset-alt").value.trim();
  if (!file) { showToast("Selecione um arquivo.", true); return; }
  if (mediaType === "image" && !alt) { showToast("Informe o texto alternativo da imagem.", true); return; }
  if (role === "thumbnail" && mediaType !== "image") { showToast("Miniaturas precisam ser imagens.", true); return; }
  const button = $("#upload-project-asset"), status = $("#project-asset-status");
  button.disabled = true; status.textContent = "Preparando upload seguro…";
  const metadata = {
    media_type: mediaType,
    role,
    title: $("#project-asset-title").value.trim(),
    alt,
    description: $("#project-asset-description").value.trim(),
    filename: file.name,
    size_bytes: file.size,
    parent_media_id: null
  };
  if (role === "thumbnail") {
    const parent = Number($("#project-asset-parent").value);
    if (!Number.isInteger(parent) || parent < 1) {
      button.disabled = false;
      showToast("Informe o ID do modelo GLB associado.", true);
      return;
    }
    metadata.parent_media_id = parent;
  }
  try {
    if (uploadMode === "vercel-blob") {
      const intent = await api(`/projects/${editorState.id}/assets/upload-intent`, {
        method: "POST", body: JSON.stringify(metadata)
      });
      await uploadToVercelBlob(file, intent, (loaded, total) => {
        status.textContent = `Enviando diretamente ao armazenamento… ${Math.round(loaded / total * 100)}%`;
      });
      const saved = await api(`/projects/${editorState.id}/assets/upload-complete`, {
        method: "POST",
        body: JSON.stringify({...metadata, storage_key: intent.storage_key})
      });
      $("#project-asset-file").value = "";
      status.textContent = `Arquivo verificado · ${Math.ceil(saved.size_bytes / 1024)} KB · privado até publicação`;
      showToast("Arquivo enviado e verificado na biblioteca privada.");
    } else {
      const form = new FormData();
      form.set("file", file); form.set("media_type", mediaType); form.set("role", role);
      form.set("title", metadata.title); form.set("alt", alt);
      form.set("description", metadata.description);
      if (metadata.parent_media_id) form.set("parent_media_id", String(metadata.parent_media_id));
      const result = await api(`/projects/${editorState.id}/assets`, {method:"POST", body:form});
      $("#project-asset-file").value = "";
      status.textContent = `Arquivo recebido · ${Math.ceil(result.size_bytes/1024)} KB · privado até publicação`;
      showToast("Arquivo enviado para a biblioteca privada.");
    }
    await loadProjectAssets();
  } catch(error) {
    status.textContent = error.message;
    showToast(error.message,true);
  } finally {
    button.disabled = false;
  }
}
async function syncProjectEditorFromServer() {
  if (editorState?.kind !== "project" || !editorState.id) return;
  const projects = await api("/projects");
  const project = projects.find((item) => Number(item.id) === Number(editorState.id));
  if (!project) return;
  const mediaFields = new Set(["image_url", "image_alt", "gallery", "video", "model_url"]);
  document.querySelectorAll("[data-project-field]").forEach((field) => {
    const key = field.dataset.projectField;
    if (!mediaFields.has(key)) return;
    const value = project[key];
    if (field.type === "checkbox") {
      field.checked = Boolean(value);
    } else if (["disciplines", "specialties", "tools"].includes(key)) {
      field.value = Array.isArray(value) ? value.join("\n") : "";
    } else if (["gallery", "case_study", "video", "code_sample"].includes(key)) {
      const fallback = ["gallery", "case_study"].includes(key) ? "[]" : "null";
      field.value = value === null || value === undefined ? fallback : JSON.stringify(value, null, 2);
    } else {
      field.value = value ?? "";
    }
  });
}

async function publishProjectAsset(id) {
  if (!adminUploadEnabled) { showToast("Biblioteca de mídia indisponível: armazenamento ou migração do banco pendente.", true); return; }
  if (!confirm("Publicar este arquivo no portfólio?")) return;
  const status = document.querySelector("#project-asset-status");
  status.textContent = "Publicando no armazenamento público e verificando integridade…";
  try {
    await api(`/projects/${editorState.id}/assets/${id}/publish`, { method: "POST" });
    await Promise.allSettled([syncProjectEditorFromServer(), loadProjectAssets(), loadProjects()]);
    status.textContent = "Arquivo publicado e verificado.";
    showToast("Arquivo publicado.");
  } catch (error) {
    status.textContent = error.message;
    showToast(error.message, true);
  }
}

async function deleteProjectAsset(id) {
  if (!window.confirm("Excluir permanentemente este arquivo?")) return;
  try {
    const result = await api(`/projects/${editorState.id}/assets/${id}`, { method: "DELETE" });
    showToast(result.status === "deleted" ? "Arquivo removido." : "Arquivo ocultado; limpeza pendente.");
  } catch (error) {
    showToast(error.message, true);
  } finally {
    await Promise.allSettled([syncProjectEditorFromServer(), loadProjectAssets(), loadProjects()]);
  }
}

function readProjectEditorPayload() {
  const source = {};
  document.querySelectorAll("[data-project-field]").forEach((field) => {
    const key = field.dataset.projectField;
    if (field.type === "checkbox") source[key] = field.checked;
    else if (key === "featured_order") source[key] = Number(field.value || 0);
    else if (["disciplines", "specialties", "tools"].includes(key)) source[key] = field.value.split("\\n").map((item) => item.trim()).filter(Boolean);
    else if (["gallery", "case_study", "video", "code_sample"].includes(key)) {
      const raw = field.value.trim();
      source[key] = raw ? JSON.parse(raw) : (["gallery", "case_study"].includes(key) ? [] : null);
    } else source[key] = field.value.trim();
  });
  const payload = projectPayload(source);
  if (!payload.slug || !payload.title || !payload.description) throw new Error("Slug, título e descrição são obrigatórios.");
  if (!Number.isInteger(payload.featured_order) || payload.featured_order < 0 || payload.featured_order > 99) throw new Error("A ordem do destaque deve ser um número inteiro entre 0 e 99.");
  return payload;
}
function safePreviewAsset(value) {
  if (typeof value !== "string" || !value.trim()) return "";
  try {
    const url = new URL(value, window.location.origin);
    if (url.username || url.password || !["https:", "http:"].includes(url.protocol)) return "";
    if (url.protocol === "http:" && url.origin !== window.location.origin) return "";
    return url.href;
  } catch { return ""; }
}
function previewProjectEditor() {
  try {
    const payload = readProjectEditorPayload();
    const image = safePreviewAsset(payload.image_url) || safePreviewAsset(payload.gallery?.[0]?.src);
    const gallery = (payload.gallery || []).map((item) => ({ ...item, src: safePreviewAsset(item.src) })).filter((item) => item.src);
    const tags = [...payload.disciplines, ...payload.specialties, ...payload.tools].slice(0, 10);
    const videoUrl = safePreviewAsset(payload.video?.src);
    $("#project-preview-content").innerHTML = `<article class="project-preview"><div class="project-preview__media">${image ? `<img src="${escapeHtml(image)}" alt="${escapeHtml(payload.image_alt || payload.title)}">` : '<span>Sem imagem de capa</span>'}</div><div class="project-preview__body"><p class="eyebrow">${escapeHtml(payload.category || payload.area)} · ${escapeHtml(payload.status)}</p><h2>${escapeHtml(payload.title)}</h2><p>${escapeHtml(payload.description)}</p><div class="project-preview__state"><span>${payload.published ? "Publicado" : "Rascunho — não aparece no site público"}</span><span>${payload.featured ? `Destaque na Home · ordem ${payload.featured_order}` : "Sem destaque na Home"}</span></div>${tags.length ? `<div class="project-preview__tags">${tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>` : ""}${gallery.length ? `<div class="project-preview__gallery">${gallery.slice(0, 6).map((item) => `<figure><img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt || payload.title)}"><figcaption>${escapeHtml(item.alt || "Imagem do projeto")}</figcaption></figure>`).join("")}</div>` : ""}${videoUrl ? `<p><a href="${escapeHtml(videoUrl)}" target="_blank" rel="noopener noreferrer">Abrir vídeo: ${escapeHtml(payload.video.title || "Prévia")}</a></p>` : ""}</div></article>`;
    $("#project-preview-dialog").showModal();
  } catch (error) { showToast(`Não foi possível gerar a prévia: ${error.message}`, true); }
}
async function saveProjectEditor() {
  if (editorState?.kind !== "project") return;
  let payload;
  try { payload = readProjectEditorPayload(); }
  catch (error) { showToast(`Revise os campos do projeto: ${error.message}`, true); return; }
  const method = editorState.id ? "PUT" : "POST";
  const path = editorState.id ? `/projects/${editorState.id}` : "/projects";
  const button = $("#save-project");
  button.disabled = true;
  try {
    await api(path, { method, body: JSON.stringify(payload) });
    $("#project-dialog").close();
    showToast("Projeto salvo e registrado na auditoria.");
    await loadProjects();
  } catch (error) {
    showToast(error.message, true);
  } finally {
    button.disabled = false;
  }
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
  if (!modelUploadEnabled) {
    showToast("O versionamento legado está desativado. Envie GLB pela biblioteca de arquivos do projeto.", true);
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
    const form = new URLSearchParams({
      username: $("#username").value.trim(),
      password: $("#password").value
    });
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
$("#passkey-login").addEventListener("click", loginWithPasskey);
$("#passkey-registration-form").addEventListener("submit", registerPasskey);
$("#revoke-other-sessions").addEventListener("click", revokeOtherSessions);
$("#passkeys-list").addEventListener("click", (event) => {
  const revoke = event.target.closest("[data-revoke-passkey]");
  const rename = event.target.closest("[data-rename-passkey]");
  if (revoke) removePasskey(Number(revoke.dataset.revokePasskey));
  if (rename) renamePasskey(Number(rename.dataset.renamePasskey));
});
$("#sessions-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-revoke-session]");
  if (button) revokeSession(Number(button.dataset.revokeSession), button.dataset.current === "true");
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
    adminUsername = form.get("username");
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
$("#import-catalog").addEventListener("click", () => $("#catalog-import-file").click());
$("#catalog-import-file").addEventListener("change", async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  try { await previewCatalogImport(file); }
  catch (error) { showToast(error.message || "Não foi possível ler o catálogo.", true); }
});
$("#catalog-import-preview").addEventListener("click", (event) => {
  if (event.target.closest("[data-catalog-import-cancel]")) {
    pendingCatalogImport = [];
    pendingCatalogPublish = [];
    $("#catalog-import-preview").hidden = true;
  }
  if (event.target.closest("[data-catalog-import-confirm]")) executeCatalogImport();
});
$("#project-search").addEventListener("input", () => renderProjects(JSON.parse($("#projects-list").dataset.items || "[]")));
$("#project-publication").addEventListener("change", () => renderProjects(JSON.parse($("#projects-list").dataset.items || "[]")));
$("#refresh-projects").addEventListener("click", loadProjects);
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
$("#save-project").addEventListener("click", saveProjectEditor);
$("#preview-project").addEventListener("click", previewProjectEditor);

$("#upload-project-asset").addEventListener("click", uploadProjectAsset);
$("#project-assets-list").addEventListener("click", (event) => {
  const publish = event.target.closest("[data-publish-project-asset]");
  const remove = event.target.closest("[data-delete-project-asset]");
  if (publish) publishProjectAsset(Number(publish.dataset.publishProjectAsset));
  if (remove) deleteProjectAsset(Number(remove.dataset.deleteProjectAsset));
});
$("#versions-list").addEventListener("click", (event) => {
  const button = event.target.closest("[data-activate-version]");
  if (button) activateVersion(Number(button.dataset.activateVersion));
});
$("#create-version").addEventListener("click", createAndUploadVersion);
$("#reconcile-storage").addEventListener("click", reconcileStorage);
$("#refresh-audit").addEventListener("click", loadAudit);
if (!adminUploadEnabled) {
  const projectAssetUpload = $("#upload-project-asset");
  if (projectAssetUpload) projectAssetUpload.disabled = true;
  const projectAssetStatus = $("#project-asset-status");
  if (projectAssetStatus) projectAssetStatus.textContent = "Biblioteca de mídia indisponível: armazenamento ou migração do banco pendente.";
}
if (!modelUploadEnabled) {
  $("#model-file").disabled = true;
  $("#create-version").disabled = true;
  $("#create-version").title = "Use a biblioteca de arquivos do projeto para enviar GLB nesta hospedagem.";
  const uploadNotice = document.createElement("p");
  uploadNotice.className = "muted";
  uploadNotice.textContent = "O versionamento legado está desativado neste runtime. Envie GLB pela biblioteca de arquivos do projeto.";
  $(".upload-box").append(uploadNotice);
}
window.addEventListener("pagehide", () => { accessToken = null; });
window.addEventListener("pageshow", (event) => {
  if (event.persisted) showLogin("Sessão local encerrada. Autentique-se novamente.");
});
showLogin();
