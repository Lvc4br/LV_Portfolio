const baseUrl = (process.env.SMOKE_BASE_URL || "https://luca-toniolo.vercel.app").replace(/\/$/, "");
const timeoutMs = Number(process.env.SMOKE_TIMEOUT_MS || 15000);
const failures = [];
const checks = [];

async function request(path, expectedStatus = 200) {
  const url = new URL(path, baseUrl);
  let response;
  try {
    const baseOrigin = new URL(baseUrl).origin;
    let currentUrl = url;
    for (let redirects = 0; redirects <= 5; redirects += 1) {
      response = await fetch(currentUrl, { signal: AbortSignal.timeout(timeoutMs), redirect: "manual" });
      if (![301, 302, 303, 307, 308].includes(response.status)) break;
      const location = response.headers.get("location");
      if (!location) {
        failures.push(path + ": redirect response is missing a Location header");
        break;
      }
      const nextUrl = new URL(location, currentUrl);
      if (nextUrl.origin !== baseOrigin) {
        failures.push(path + ": cross-origin redirect blocked (" + nextUrl.origin + ")");
        break;
      }
      if (redirects === 5) {
        failures.push(path + ": too many redirects");
        break;
      }
      currentUrl = nextUrl;
    }
  } catch (error) {
    const detail = error?.name === "TimeoutError" || error?.name === "AbortError"
      ? "request timed out"
      : `network request failed (${error?.name || "Error"})`;
    checks.push({ path, status: null, expectedStatus, ok: false, error: detail });
    failures.push(path + ": " + detail);
    return new Response("", { status: 599, statusText: "Network error" });
  }
  const ok = response.status === expectedStatus;
  checks.push({ path, status: response.status, expectedStatus, ok });
  if (!ok) failures.push(path + ": expected HTTP " + expectedStatus + ", received " + response.status);
  return response;
}

const root = await request("/");
const rootHtml = await root.text();
if (!root.headers.get("content-type")?.includes("text/html")) failures.push("/: expected HTML content-type");
if (!/<title>[^<]+<\/title>/i.test(rootHtml)) failures.push("/: missing document title");

const assetPaths = [
  ...[...rootHtml.matchAll(/(?:src|href)="([^"]+\.(?:js|css)(?:\?[^"]*)?)"/g)].map((match) => match[1]),
];
if (assetPaths.length === 0) failures.push("/: no JS/CSS entry assets found");
for (const asset of [...new Set(assetPaths)]) {
  const response = await request(asset);
  if (!response.ok) continue;
  const type = response.headers.get("content-type") || "";
  if (asset.endsWith(".js") && !type.includes("javascript")) failures.push(asset + ": unexpected content-type " + type);
  if (asset.endsWith(".css") && !type.includes("text/css")) failures.push(asset + ": unexpected content-type " + type);
}

const robots = await request("/robots.txt");
const robotsText = await robots.text();
if (!robotsText.toLowerCase().includes("sitemap:")) failures.push("/robots.txt: missing Sitemap directive");

const sitemap = await request("/sitemap.xml");
const sitemapText = await sitemap.text();
const sitemapUrls = [...sitemapText.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1].trim());
if (sitemapUrls.length === 0) failures.push("/sitemap.xml: no <loc> entries found");
const sitemapOrigin = new URL(baseUrl).origin;
for (const value of sitemapUrls) {
  let parsed;
  try { parsed = new URL(value); } catch { failures.push("sitemap: invalid URL " + value); continue; }
  if (parsed.origin !== sitemapOrigin) {
    failures.push("sitemap: URL outside production origin: " + value);
    continue;
  }
  await request(parsed.pathname + parsed.search);
}

for (const alias of ["/3d", "/programacao", "/work/ux-ui"]) {
  await request(alias);
}

await request("/work/3d/__dynamic-catalog-fallback__");

// The public Vercel deployment must never publish the private dashboard or its assets.
for (const privatePath of ["/admin", "/admin/", "/admin/index.html", "/admin/app.js", "/admin/styles.css", "/admin/config.js"]) {
  await request(privatePath, 404);
}

// Public API smoke: read-only checks only. Never POST a synthetic contact to production.
const apiHealth = await request("/health");
const healthPayload = await apiHealth.json().catch(() => null);
if (healthPayload?.status !== "ok") failures.push("/health: unexpected JSON health payload");

const apiReady = await request("/ready");
const readyPayload = await apiReady.json().catch(() => null);
if (readyPayload?.status !== "ready") failures.push("/ready: database readiness check did not return ready");

try {
  const origin = new URL(baseUrl).origin;
  const cors = await fetch(new URL("/api/v1/contact", baseUrl), {
    method: "OPTIONS",
    headers: {
      Origin: origin,
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type",
    },
    signal: AbortSignal.timeout(timeoutMs),
  });
  const allowedOrigin = cors.headers.get("access-control-allow-origin");
  const allowedMethods = cors.headers.get("access-control-allow-methods") || "";
  const ok = cors.status === 200 && allowedOrigin === origin && allowedMethods.includes("POST");
  checks.push({ path: "OPTIONS /api/v1/contact", status: cors.status, expectedStatus: 200, ok });
  if (!ok) failures.push("OPTIONS /api/v1/contact: CORS preflight did not authorize the configured production origin");
} catch (error) {
  checks.push({ path: "OPTIONS /api/v1/contact", status: null, expectedStatus: 200, ok: false, error: error?.name || "Error" });
  failures.push("OPTIONS /api/v1/contact: CORS preflight request failed");
}

const unknown = await request("/__production-smoke-route-that-must-not-exist__", 404);
if (unknown.status !== 404) failures.push("unknown route should return HTTP 404");

console.log(JSON.stringify({
  baseUrl,
  checkedAt: new Date().toISOString(),
  totalChecks: checks.length,
  passed: checks.filter((check) => check.ok).length,
  failed: failures.length,
  checks,
  failures,
}, null, 2));

if (failures.length > 0) process.exitCode = 1;
