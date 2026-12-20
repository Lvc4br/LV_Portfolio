import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const script = join(root, "scripts", "smoke-production.mjs");

async function startFixture({ missingScript = false, networkFailure = false, redirectScriptTo = null } = {}) {
  const server = createServer((request, response) => {
    const origin = `http://${request.headers.host}`;
    const html = '<!doctype html><html><head><title>Smoke fixture</title><script type="module" src="/assets/index.js"></script><link rel="stylesheet" href="/assets/index.css"></head><body></body></html>';
    if (request.method === "OPTIONS" && request.url === "/api/v1/contact") {
      response.writeHead(200, {
        "access-control-allow-origin": request.headers.origin || origin,
        "access-control-allow-methods": "GET, POST, OPTIONS",
        "access-control-allow-headers": "Content-Type",
      }).end();
    } else if (request.url === "/") {
      response.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(html);
    } else if (request.url === "/health") {
      response.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ status: "ok" }));
    } else if (request.url === "/ready") {
      response.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify({ status: "ready" }));
    } else if (request.url === "/assets/index.js") {
      if (networkFailure) {
        request.socket.destroy();
        return;
      }
      if (redirectScriptTo) {
        response.writeHead(302, { location: redirectScriptTo }).end();
        return;
      }
      response.writeHead(missingScript ? 404 : 200, { "content-type": "application/javascript" }).end("console.log('ok')");
    } else if (request.url === "/assets/index.css") {
      response.writeHead(200, { "content-type": "text/css" }).end("body{margin:0}");
    } else if (request.url === "/robots.txt") {
      response.writeHead(200, { "content-type": "text/plain" }).end(`User-agent: *\\nAllow: /\\nSitemap: ${origin}/sitemap.xml\\n`);
    } else if (request.url === "/sitemap.xml") {
      response.writeHead(200, { "content-type": "application/xml" }).end(`<?xml version="1.0"?><urlset><url><loc>${origin}/</loc></url><url><loc>${origin}/work</loc></url></urlset>`);
    } else if (["/admin", "/admin/", "/admin/index.html", "/admin/app.js", "/admin/styles.css", "/admin/config.js", "/__production-smoke-route-that-must-not-exist__"].includes(request.url)) {
      response.writeHead(404).end("Not found");
    } else if (request.url?.startsWith("/")) {
      response.writeHead(200, { "content-type": "text/html" }).end(html);
    } else {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  return { server, baseUrl: `http://127.0.0.1:${address.port}` };
}

async function runSmoke(baseUrl) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [script], {
      cwd: root,
      env: { ...process.env, SMOKE_BASE_URL: baseUrl, SMOKE_TIMEOUT_MS: "3000" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8").on("data", (chunk) => { stdout += chunk; });
    child.stderr.setEncoding("utf8").on("data", (chunk) => { stderr += chunk; });
    child.once("error", reject);
    child.once("close", (code) => resolve({ code, stdout, stderr }));
  });
}

describe("production HTTP smoke regression", () => {
  it("accepts a healthy site, assets, sitemap, aliases, private admin exclusion and intentional 404", async () => {
    const { server, baseUrl } = await startFixture();
    try {
      const result = await runSmoke(baseUrl);
      expect(result.code, result.stderr).toBe(0);
      const report = JSON.parse(result.stdout);
      expect(report.failed).toBe(0);
      expect(report.totalChecks).toBeGreaterThanOrEqual(16);
      expect(report.checks.filter((check) => check.path.startsWith("/admin")).every((check) => check.expectedStatus === 404 && check.ok)).toBe(true);
      expect(report.checks.some((check) => check.path.startsWith("/models/inbox/"))).toBe(false);
      expect(report.checks.some((check) => check.expectedStatus === 404 && check.ok)).toBe(true);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  }, 15000);

  it("fails when a required entry asset is missing", async () => {
    const { server, baseUrl } = await startFixture({ missingScript: true });
    try {
      const result = await runSmoke(baseUrl);
      expect(result.code).toBe(1);
      const report = JSON.parse(result.stdout);
      expect(report.failures.some((failure) => failure.includes("/assets/index.js"))).toBe(true);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  }, 15000);
});

  it("reports a network failure as a failed check instead of crashing without a report", async () => {
    const { server, baseUrl } = await startFixture({ networkFailure: true });
    try {
      const result = await runSmoke(baseUrl);
      expect(result.code).toBe(1);
      const report = JSON.parse(result.stdout);
      expect(report.failures.some((failure) => failure.includes("network request failed"))).toBe(true);
      expect(report.checks.some((check) => check.path === "/assets/index.js" && check.status === null)).toBe(true);
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  }, 15000);

  it("blocks cross-origin redirects instead of following untrusted destinations", async () => {
    let externalHits = 0;
    const external = createServer((_request, response) => {
      externalHits += 1;
      response.writeHead(200, { "content-type": "application/javascript" }).end("console.log('external')");
    });
    await new Promise((resolve, reject) => {
      external.once("error", reject);
      external.listen(0, "127.0.0.1", resolve);
    });
    const externalAddress = external.address();
    const target = `http://127.0.0.1:${externalAddress.port}/external.js`;
    const { server, baseUrl } = await startFixture({ redirectScriptTo: target });
    try {
      const result = await runSmoke(baseUrl);
      expect(result.code).toBe(1);
      const report = JSON.parse(result.stdout);
      expect(report.failures.some((failure) => failure.includes("cross-origin redirect blocked"))).toBe(true);
      expect(externalHits).toBe(0);
    } finally {
      await new Promise((resolve) => server.close(resolve));
      await new Promise((resolve) => external.close(resolve));
    }
  }, 15000);
