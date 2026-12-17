import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { ptBRProjectContent } from "../src/data/ptBRProjectContent.js";

const siteUrl = (process.env.VITE_SITE_URL || "https://luca-toniolo.vercel.app").replace(/\/+$/, "");
const basePath = (process.env.VITE_BASE_PATH || "/").replace(/^\/+|\/+$/g, "");
const publicBasePath = basePath ? "/" + basePath : "";
const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const distDirectory = process.env.PRERENDER_DIST_DIR || "dist";
const template = await readFile(join(distDirectory, "index.html"), "utf8");
const staticPaths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, url]) => new URL(url).pathname)
  .map((path) => {
    if (!publicBasePath) return path;
    if (path === publicBasePath || path === publicBasePath + "/") return "/";
    return path.startsWith(publicBasePath + "/") ? path.slice(publicBasePath.length) : path;
  });

const remoteProjectMetadata = new Map();
const remotePaths = [];
const apiBaseUrl = (process.env.VITE_API_BASE_URL || "").trim().replace(/\/+$/, "");
if (apiBaseUrl) {
  try {
    const apiUrl = new URL(apiBaseUrl);
    const localDevelopment = apiUrl.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(apiUrl.hostname);
    if (apiUrl.protocol !== "https:" && !localDevelopment) {
      throw new Error("VITE_API_BASE_URL deve usar HTTPS fora do desenvolvimento local.");
    }
    const response = await fetch(apiUrl.origin + "/api/v1/projects", {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("API retornou HTTP " + response.status);
    const remoteProjects = await response.json();
    if (!Array.isArray(remoteProjects)) throw new Error("API retornou catálogo inválido.");
    for (const project of remoteProjects) {
      if (
        project?.published !== true ||
        !["3d", "code"].includes(project.area) ||
        typeof project.slug !== "string" ||
        !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) ||
        typeof project.title !== "string" ||
        !project.title.trim()
      ) continue;
      const path = "/work/" + project.area + "/" + project.slug;
      remoteProjectMetadata.set(path, {
        title: project.title.trim(),
        description: typeof project.description === "string" ? project.description.trim() : "",
      });
      remotePaths.push(path);
    }
  } catch (error) {
    console.warn("Catálogo remoto indisponível durante pré-renderização; mantendo rotas estáticas locais:", error.message);
  }
}
const paths = [...staticPaths, ...remotePaths];

const pageMetadata = {
  "/about": {
    title: "Sobre — Luca Toniolo | LV Digital Works",
    description: "Conheça a trajetória, os interesses e os projetos de Luca Toniolo em desenvolvimento de software, 3D e Technical Art.",
  },
  "/contact": {
    title: "Contato — Luca Toniolo | LV Digital Works",
    description: "Entre em contato com Luca Toniolo e conheça seus canais profissionais e projetos.",
  },
  "/academic": {
    title: "Formação e projetos acadêmicos — Luca Toniolo",
    description: "Projetos e experiências do curso Técnico em Desenvolvimento de Sistemas na ETEC de Itaquera.",
  },
  "/academic/tcc": {
    title: "TCC — Luca Toniolo",
    description: "Acompanhamento transparente da etapa preparatória do Trabalho de Conclusão de Curso.",
  },
  "/experience": {
    title: "Experiência profissional — Luca Toniolo",
    description: "Trajetória profissional e experiência como Jovem Aprendiz em Desenvolvimento de Sistemas.",
  },
  "/lab": {
    title: "Laboratório interativo — Luca Toniolo",
    description: "Laboratório de materiais 3D com propriedades físicas interativas renderizadas em Three.js.",
  },
  "/biblioteca-3d": {
    title: "Biblioteca 3D — Atelier Silver | Luca Toniolo",
    description: "Biblioteca experimental de modelos 3D, catálogo documental e visualização de arquivos GLB no portfólio de Luca Toniolo.",
  },
  "/privacidade": {
    title: "Aviso de privacidade — Luca Toniolo",
    description: "Informações sobre os dados tratados pelo portfólio de Luca Toniolo, formulário de contato e métricas de navegação.",
  },
  "/curriculo": {
    title: "Currículo — Luca Toniolo",
    description: "Currículo profissional de Luca Toniolo: desenvolvimento de sistemas, Python, inteligência artificial e produção 3D.",
  },
  "/": {
    title: "LV Digital Works — Luca Toniolo, Creative Technologist",
    description: "Portfólio de Luca Toniolo: desenvolvimento de sistemas, automação, inteligência artificial, projetos 3D e tecnologia criativa.",
  },
  "/work": {
    title: "Projetos selecionados — Luca Toniolo",
    description: "Conheça projetos selecionados de desenvolvimento de sistemas, automação, visualização 3D e tecnologia criativa de Luca Toniolo.",
  },
  "/work/3d": {
    title: "3D e visualização — Luca Toniolo",
    description: "Uma coleção de projetos de modelagem 3D, visualização de produtos, iluminação e arte digital de Luca Toniolo.",
  },
  "/work/code": {
    title: "Desenvolvimento e UX — Luca Toniolo",
    description: "Projetos de software, APIs, automação, exercícios de programação e protótipos interativos de Luca Toniolo.",
  },
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function replaceMeta(html, attribute, key, content) {
  const tags = html.match(/<meta\b[^>]*>/g) || [];
  const current = tags.find((tag) => tag.includes(attribute + '="' + key + '"'));
  if (!current) throw new Error("Meta tag ausente: " + attribute + "=" + key);
  const replacement = '<meta ' + attribute + '="' + key + '" content="' + escapeHtml(content) + '" />';
  return html.replace(current, replacement);
}

function renderMetadata(path) {
  const projectMatch = path.match(/^\/work\/(3d|code)\/([^/]+)$/);
  let metadata = remoteProjectMetadata.get(path) || pageMetadata[path];

  if (projectMatch && !remoteProjectMetadata.has(path)) {
    const id = projectMatch[2];
    const project = ptBRProjectContent[id];
    if (!project?.title || !project?.description) {
      throw new Error("Conteúdo pt-BR ausente para a rota " + path);
    }
    metadata = {
      title: project.title + " — Luca Toniolo",
      description: project.description,
    };
  }

  if (!metadata) throw new Error("Rota do sitemap sem metadados: " + path);

  const canonical = siteUrl + publicBasePath + (path === "/" ? "/" : path);
  const titleStart = template.indexOf("<title>");
  const titleEnd = template.indexOf("</title>", titleStart);
  if (titleStart < 0 || titleEnd < 0) throw new Error("Title ausente no HTML base.");
  let html = template.slice(0, titleStart) +
    "<title>" + escapeHtml(metadata.title) + "</title>" +
    template.slice(titleEnd + "</title>".length);

  html = replaceMeta(html, "name", "description", metadata.description);
  html = replaceMeta(html, "name", "robots", "index, follow, max-image-preview:large");
  html = replaceMeta(html, "property", "og:title", metadata.title);
  html = replaceMeta(html, "property", "og:description", metadata.description);
  html = replaceMeta(html, "property", "og:url", canonical);
  html = replaceMeta(html, "property", "og:image", siteUrl + publicBasePath + "/og-image.jpg");
  html = replaceMeta(html, "name", "twitter:image", siteUrl + publicBasePath + "/og-image.jpg");
  html = replaceMeta(html, "name", "twitter:title", metadata.title);
  html = replaceMeta(html, "name", "twitter:description", metadata.description);

  const linkTags = html.match(/<link\b[^>]*>/g) || [];
  const canonicalTag = linkTags.find((tag) => tag.includes('rel="canonical"'));
  if (!canonicalTag) throw new Error("Link canonical ausente no HTML base.");
  html = html.replace(canonicalTag, '<link rel="canonical" href="' + escapeHtml(canonical) + '" />');
  return html;
}

for (const path of new Set(paths)) {
  const html = renderMetadata(path);
  const outputPath = path === "/" ? join(distDirectory, "index.html") : join(distDirectory, path.slice(1), "index.html");
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, html, "utf8");
  console.log("Pré-renderizado: " + path);
}

const uniquePaths = [...new Set(paths)];
const sitemapXml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...uniquePaths.map((path) => "  <url><loc>" + escapeHtml(siteUrl + publicBasePath + (path === "/" ? "/" : path)) + "</loc></url>"),
  "</urlset>",
  "",
].join("\n");
await writeFile(join(distDirectory, "sitemap.xml"), sitemapXml, "utf8");
await writeFile(join(distDirectory, "robots.txt"), "User-agent: *\nAllow: /\n\nSitemap: " + siteUrl + publicBasePath + "/sitemap.xml\n", "utf8");

console.log("Pré-renderização concluída: " + uniquePaths.length + " rotas.");
