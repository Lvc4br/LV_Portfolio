import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { mkdtemp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const scriptPath = join(process.cwd(), "scripts", "prerender-routes.js");
const template = `<!doctype html>
<html><head>
<title>Base title</title>
<meta name="description" content="Base description" />
<meta name="robots" content="noindex" />
<meta property="og:title" content="Base title" />
<meta property="og:description" content="Base description" />
<meta property="og:url" content="https://example.test/" />
<meta property="og:image" content="https://example.test/og-image.jpg" />
<meta name="twitter:image" content="https://example.test/og-image.jpg" />
<meta name="twitter:title" content="Base title" />
<meta name="twitter:description" content="Base description" />
<link rel="canonical" href="https://example.test/" />
</head><body><div id="root"></div></body></html>`;

const publishedProjects = [
  {
    id: 9001,
    slug: "ci-dynamic-project",
    title: "Projeto dinâmico de CI",
    description: "Projeto publicado remotamente para validar a geração de rota e metadados.",
    area: "code",
    published: true,
  },
  {
    id: 9002,
    slug: "invalid slug",
    title: "Slug inválido",
    description: "Não deve gerar uma rota.",
    area: "code",
    published: true,
  },
  {
    id: 9003,
    slug: "invalid-area",
    title: "Área inválida",
    description: "Não deve gerar uma rota.",
    area: "private",
    published: true,
  },
];

async function startApiServer(statusCode = 200) {
  const server = createServer((request, response) => {
    if (request.url !== "/api/v1/projects") {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(statusCode, { "content-type": "application/json" });
    response.end(JSON.stringify(statusCode === 200 ? publishedProjects : { detail: "temporarily unavailable" }));
  });
  await new Promise((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  return { server, baseUrl: `http://127.0.0.1:${address.port}` };
}

async function runPrerender(baseUrl, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [scriptPath], {
      cwd,
      env: {
        ...process.env,
        VITE_API_BASE_URL: baseUrl,
        VITE_SITE_URL: "https://portfolio.example.test",
        VITE_BASE_PATH: "/",
        PRERENDER_DIST_DIR: join(cwd, "dist"),
      },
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

async function createBuildDirectory() {
  const cwd = await mkdtemp(join(tmpdir(), "lv-portfolio-prerender-"));
  await mkdir(join(cwd, "dist"), { recursive: true });
  await writeFile(join(cwd, "dist", "index.html"), template, "utf8");
  return cwd;
}

describe("dynamic project prerendering", () => {
  it("generates a route, canonical metadata and sitemap entry for valid published projects only", async () => {
    const { server, baseUrl } = await startApiServer();
    const cwd = await createBuildDirectory();
    try {
      const result = await runPrerender(baseUrl, cwd);
      expect(result.code, result.stderr).toBe(0);

      const routeHtml = await readFile(join(cwd, "dist", "work", "code", "ci-dynamic-project", "index.html"), "utf8");
      const sitemap = await readFile(join(cwd, "dist", "sitemap.xml"), "utf8");
      expect(routeHtml).toContain("<title>Projeto dinâmico de CI</title>");
      expect(routeHtml).toContain('href="https://portfolio.example.test/work/code/ci-dynamic-project"');
      expect(sitemap).toContain("<loc>https://portfolio.example.test/work/code/ci-dynamic-project</loc>");
      await expect(readFile(join(cwd, "dist", "work", "code", "invalid slug", "index.html"), "utf8")).rejects.toThrow();
      await expect(readFile(join(cwd, "dist", "work", "private", "invalid-area", "index.html"), "utf8")).rejects.toThrow();
    } finally {
      await new Promise((resolve) => server.close(resolve));
      await rm(cwd, { recursive: true, force: true });
    }
  }, 20000);

  it("keeps static routes buildable when the public API is unavailable", async () => {
    const { server, baseUrl } = await startApiServer(503);
    const cwd = await createBuildDirectory();
    try {
      const result = await runPrerender(baseUrl, cwd);
      expect(result.code, result.stderr).toBe(0);
      const sitemap = await readFile(join(cwd, "dist", "sitemap.xml"), "utf8");
      expect(sitemap).toContain("https://portfolio.example.test/");
      expect(sitemap).not.toContain("/work/code/ci-dynamic-project");

      const publishedStudyIds = [
        "mouse-target",
        "galeria-fotos",
        "game-tabuada",
        "aprendizado-escolar-2025",
        "csharp-learning",
        "sorveteria-etec",
      ];
      for (const id of publishedStudyIds) {
        expect(sitemap).toContain(`https://portfolio.example.test/work/code/${id}`);
        const routeHtml = await readFile(join(cwd, "dist", "work", "code", id, "index.html"), "utf8");
        expect(routeHtml).toContain("<title>");
      }
      await expect(readFile(join(cwd, "dist", "index.html"), "utf8")).resolves.toContain("<title>Luca Toniolo — 3D × Código</title>");
    } finally {
      await new Promise((resolve) => server.close(resolve));
      await rm(cwd, { recursive: true, force: true });
    }
  }, 20000);
});
