import { normalizeAnalyticsPath } from "./analytics-path.js";

const EVENT_NAME_PATTERN = /^[a-zA-Z][a-zA-Z0-9_.:-]{0,79}$/;
const SESSION_STORAGE_KEY = "nexo:session-id";
const ANALYTICS_OPT_OUT_KEY = "portfolio-analytics-opt-out";
const RESERVED_EVENT_NAMES = new Set(["page_view", "page_duration"]);

function randomId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  if (globalThis.crypto?.getRandomValues) {
    const bytes = new Uint8Array(16);
    globalThis.crypto.getRandomValues(bytes);
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = [...bytes].map((value) => value.toString(16).padStart(2, "0"));
    return `${hex.slice(0, 4).join("")}-${hex.slice(4, 6).join("")}-${hex.slice(6, 8).join("")}-${hex.slice(8, 10).join("")}-${hex.slice(10).join("")}`;
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (character) => {
    const value = Math.floor(Math.random() * 16);
    return (character === "x" ? value : (value & 0x3) | 0x8).toString(16);
  });
}

function sessionId() {
  try {
    let id = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!id) {
      id = randomId();
      sessionStorage.setItem(SESSION_STORAGE_KEY, id);
    }
    return id;
  } catch {
    return randomId();
  }
}

function currentPath() {
  return window.location.pathname || "/";
}

function isLocalHostname(hostname) {
  const normalizedHostname = String(hostname).replace(/^\[|\]$/g, "").toLowerCase();
  return normalizedHostname === "localhost"
    || normalizedHostname.endsWith(".localhost")
    || normalizedHostname === "::1"
    || normalizedHostname.startsWith("127.")
    || normalizedHostname === "0.0.0.0";
}

function canUseEndpoint(endpoint, trackDevelopment) {
  let endpointUrl;
  try {
    endpointUrl = new URL(endpoint);
  } catch {
    return false;
  }

  if (trackDevelopment) return true;
  return endpointUrl.protocol === "https:" && !isLocalHostname(endpointUrl.hostname);
}

function respectsDoNotTrack() {
  const signals = [
    window.navigator?.doNotTrack,
    window.navigator?.msDoNotTrack,
    window.doNotTrack,
  ];

  return signals.some((signal) => ["1", "yes"].includes(String(signal).toLowerCase()));
}

function deviceProfile() {
  const userAgent = window.navigator?.userAgent?.toLowerCase() ?? "";
  const platform = window.navigator?.platform?.toLowerCase() ?? "";

  let deviceType = "desktop";
  if (/ipad|tablet|kindle|silk/.test(userAgent)) deviceType = "tablet";
  else if (/mobi|iphone|ipod|android/.test(userAgent)) deviceType = "mobile";

  let browserName = "unknown";
  if (/samsungbrowser/.test(userAgent)) browserName = "samsung internet";
  else if (/edg\//.test(userAgent)) browserName = "edge";
  else if (/opr\//.test(userAgent)) browserName = "opera";
  else if (/firefox\//.test(userAgent)) browserName = "firefox";
  else if (/crios|chrome\//.test(userAgent)) browserName = "chrome";
  else if (/chromium\//.test(userAgent)) browserName = "chromium";
  else if (/safari\//.test(userAgent) && !/chrome|crios|chromium/.test(userAgent)) browserName = "safari";
  else if (userAgent) browserName = "other";

  let osName = "unknown";
  if (/iphone|ipad|ipod/.test(userAgent)) osName = "ios";
  else if (/android/.test(userAgent)) osName = "android";
  else if (/windows/.test(userAgent)) osName = "windows";
  else if (/mac os|macintosh/.test(userAgent) || platform.includes("mac")) osName = "macos";
  else if (/cros/.test(userAgent)) osName = "chromeos";
  else if (/linux/.test(userAgent) || platform.includes("linux")) osName = "linux";
  else if (userAgent) osName = "other";

  return { device_type: deviceType, browser_name: browserName, os_name: osName };
}

export function createNexoTracker({
  endpoint,
  siteId,
  enabled = true,
  trackDevelopment = false,
} = {}) {
  if (
    !endpoint
    || !siteId
    || typeof window === "undefined"
    || !canUseEndpoint(endpoint, trackDevelopment)
  ) {
    return { track() {}, page() {}, destroy() {} };
  }

  const localHost = isLocalHostname(window.location.hostname);
  const storedOptOut = (() => { try { return localStorage.getItem(ANALYTICS_OPT_OUT_KEY) === "true"; } catch { return false; } })();\n  const active = enabled && !storedOptOut && !window.__nexoAnalyticsDisabled && !respectsDoNotTrack() && (!localHost || trackDevelopment);
  function isCurrentlyEnabled() {
    try {
      return active && !window.__nexoAnalyticsDisabled && localStorage.getItem(ANALYTICS_OPT_OUT_KEY) !== "true";
    } catch {
      return active && !window.__nexoAnalyticsDisabled;
    }
  }
  const tabSessionId = active ? sessionId() : null;
  const profile = active ? deviceProfile() : null;
  const doc = typeof document === "undefined" ? null : document;
  let lastPath = "";
  let destroyed = false;
  let activeSince = null;
  let elapsedActiveMs = 0;

  function clockNow() {
    return globalThis.performance?.now?.() ?? Date.now();
  }

  function resumePageClock() {
    if (activeSince === null && (!doc || !doc.hidden)) activeSince = clockNow();
  }

  function pausePageClock() {
    if (activeSince === null) return;
    elapsedActiveMs += Math.max(0, clockNow() - activeSince);
    activeSince = null;
  }

  function send(eventName, path, durationMs = null) {
    if (!isCurrentlyEnabled() || destroyed) return;
    const body = {
      event_id: randomId(),
      site_id: siteId,
      session_id: tabSessionId,
      event_name: eventName,
      path: normalizeAnalyticsPath(path),
      ...profile,
    };
    if (durationMs !== null) body.duration_ms = Math.min(86_400_000, Math.max(0, Math.round(durationMs)));

    try {
      void fetch(endpoint, {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        keepalive: true,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      }).catch(() => {});
    } catch {
      // Analytics must never interfere with the portfolio experience.
    }
  }

  function flushPageDuration(path) {
    pausePageClock();
    const duration = elapsedActiveMs;
    elapsedActiveMs = 0;
    if (duration > 0) send("page_duration", path, duration);
  }

  function track(eventName, path = lastPath || currentPath()) {
    if (
      !active
      || destroyed
      || typeof eventName !== "string"
      || !EVENT_NAME_PATTERN.test(eventName)
      || RESERVED_EVENT_NAMES.has(eventName)
    ) return;
    send(eventName, path);
  }

  function page(path = currentPath()) {
    const safePath = normalizeAnalyticsPath(path);
    if (!isCurrentlyEnabled() || destroyed || safePath === lastPath) return;
    if (lastPath) flushPageDuration(lastPath);
    lastPath = safePath;
    elapsedActiveMs = 0;
    send("page_view", safePath);
    resumePageClock();
  }

  function onVisibilityChange() {
    if (doc?.hidden) pausePageClock();
    else resumePageClock();
  }

  function onPageHide() {
    if (lastPath) flushPageDuration(lastPath);
  }

  function onPageShow(event) {
    if (event.persisted) {
      lastPath = "";
      page();
    }
  }

  if (active) {
    doc?.addEventListener?.("visibilitychange", onVisibilityChange);
    window.addEventListener?.("pagehide", onPageHide);
    window.addEventListener?.("pageshow", onPageShow);
  }

  return {
    track,
    page,
    destroy() {
      if (lastPath) flushPageDuration(lastPath);
      destroyed = true;
      doc?.removeEventListener?.("visibilitychange", onVisibilityChange);
      window.removeEventListener?.("pagehide", onPageHide);
      window.removeEventListener?.("pageshow", onPageShow);
    },
  };
}
