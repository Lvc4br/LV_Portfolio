const baseUrl = new URL(process.env.SMOKE_BASE_URL || "https://lvc4br.github.io/LV_Portfolio/");
if (!baseUrl.pathname.endsWith("/")) baseUrl.pathname += "/";
const timeoutMs = Number(process.env.SMOKE_TIMEOUT_MS || 15000);
const failures = [];
const checks = [];

async function request(target, expectedStatus = 200) {
  const url = target instanceof URL ? target : new URL(String(target).replace(/^\/+/, ""), baseUrl);
  let response;
  try {
    response = await fetch(url, { signal: AbortSignal.timeout(timeoutMs), redirect: "follow" });
  } catch (error) {
    const detail = error?.name === "TimeoutError" || error?.name === "AbortError"
      ? "request timed out"
      : "network request failed (" + (error?.name || "Error") + ")";
    checks.push({ url: url.href, status: null, expectedStatus, ok: false, error: detail });
    failures.push(url.pathname + ": " + detail);
    return null;
  }
  const ok = response.status === expectedStatus;
  checks.push({ url: url.href, status: response.status, expectedStatus, ok });
  if (!ok) failures.push(url.pathname + ": expected HTTP " + expectedStatus + ", received " + response.status);
  return response;
}

const root = await request("");
if (root) {
  const html = await root.text();
  if (!root.headers.get("content-type")?.includes("text/html")) failures.push("/: expected HTML content-type");
  if (!/<title>[^<]+<\/title>/i.test(html)) failures.push("/: missing document title");

  const assets = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css)(?:\?[^\"]*)?)"/g)].map((match) => match[1]);
  if (assets.length === 0) failures.push("/: no JS/CSS entry assets found");
  for (const asset of [...new Set(assets)]) {
    const response = await request(new URL(asset, baseUrl));
    if (!response?.ok) continue;
    const type = response.headers.get("content-type") || "";
    if (asset.endsWith(".js") && !type.includes("javascript")) failures.push(asset + ": unexpected JavaScript content-type " + type);
    if (asset.endsWith(".css") && !type.includes("text/css")) failures.push(asset + ": unexpected CSS content-type " + type);
  }
}

const repositoryMedia = [
  "https://raw.githubusercontent.com/Lvc4br/Projetos-PW-ETEC/main/Sorveteria/imgs/imgs/thumbnail.jpeg",
  "https://raw.githubusercontent.com/Lvc4br/Projetos-PW-ETEC/main/Sorveteria/imgs/imgs/logo_sorveteria.png",
  "https://raw.githubusercontent.com/Lvc4br/Projetos-PW-ETEC/main/Sorveteria/imgs/imgs/Milkshake_Strawberry.png",
  "https://raw.githubusercontent.com/Lvc4br/Projetos-PW-ETEC/main/Sorveteria/imgs/imgs/milkshake-chocolate.png",
  "https://raw.githubusercontent.com/Lvc4br/Projetos-PW-ETEC/main/Sorveteria/imgs/imgs/sundae-morango.png",
];
for (const mediaUrl of repositoryMedia) {
  const response = await request(new URL(mediaUrl));
  if (response?.ok && !response.headers.get("content-type")?.startsWith("image/")) {
    failures.push(mediaUrl + ": expected image content-type");
  }
}

const routes = [
  "curriculo/",
  "experience/",
  "academic/",
  "academic/tcc/",
  "lab/",
  "privacidade/",
  "work/",
  "work/3d/",
  "work/code/",
  "biblioteca-3d/",
  "work/code/sorveteria-etec/",
];
for (const route of routes) await request(route);

const robots = await request("robots.txt");
if (robots) {
  const text = await robots.text();
  if (!text.toLowerCase().includes("sitemap:")) failures.push("robots.txt: missing Sitemap directive");
}

const sitemap = await request("sitemap.xml");
if (sitemap) {
  const text = await sitemap.text();
  const urls = [...text.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1].trim());
  if (urls.length === 0) failures.push("sitemap.xml: no location entries found");
  for (const value of urls) {
    try {
      const parsed = new URL(value);
      if (parsed.origin !== baseUrl.origin || !parsed.pathname.startsWith(baseUrl.pathname)) {
        failures.push("sitemap.xml: URL outside preview base path: " + value);
      }
    } catch {
      failures.push("sitemap.xml: invalid URL " + value);
    }
  }
}

console.log(JSON.stringify({
  baseUrl: baseUrl.href,
  checkedAt: new Date().toISOString(),
  totalChecks: checks.length,
  passed: checks.filter((check) => check.ok).length,
  failed: failures.length,
  checks,
  failures,
}, null, 2));

if (failures.length > 0) process.exitCode = 1;
