import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { ptBRProjectContent } from "../src/data/ptBRProjectContent.js";

const siteUrl = (process.env.VITE_SITE_URL || "https://luca-toniolo.vercel.app").replace(/\/+$/, "");
const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const template = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
  .map(([, url]) => new URL(url).pathname);

const pageMetadata = {\n  "/biblioteca-3d": {\n    title: "Biblioteca 3D — Atelier Silver | Luca Toniolo",\n    description: "Biblioteca experimental de modelos 3D, catálogo documental e visualização de arquivos GLB no portfólio de Luca Toniolo.",\n  },
  "/privacidade": {
    title: "Aviso de privacidade — Luca Toniolo",
    description: "Informações sobre os dados tratados pelo portfólio de Luca Toniolo, formulário de contato e métricas de navegação.",
  },
  "/curriculo": {
    title: "Currículo — Luca Toniolo",
    description: "Currículo profissional de Luca Toniolo: desenvolvimento de sistemas, Python, inteligência artificial e produção 3D.",
  },
  "/": {
    title: "Luca Toniolo — 3D × Código",
    description: "Portfólio de Luca Toniolo: projetos 3D, desenvolvimento front-end, design digital e experiências web com foco em clareza e execução criativa.",
  },
  "/work": {
    title: "Projetos selecionados — Luca Toniolo",
    description: "Conheça projetos selecionados de software, visualização 3D, front-end e tecnologia criativa de Luca Toniolo.",
  },
  "/work/3d": {
    title: "3D e visualização — Luca Toniolo",
    description: "Uma coleção de projetos de modelagem 3D, visualização de produtos, iluminação e arte digital de Luca Toniolo.",
  },
  "/work/code": {
    title: "Desenvolvimento e UX — Luca Toniolo",
    description: "Projetos de desenvolvimento front-end, exercícios de programação, protótipos interativos e UX de Luca Toniolo.",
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
  let metadata = pageMetadata[path];

  if (projectMatch) {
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

  const canonical = siteUrl + (path === "/" ? "/" : path);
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
  const outputPath = path === "/" ? join("dist", "index.html") : join("dist", path.slice(1), "index.html");
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, html, "utf8");
  console.log("Pré-renderizado: " + path);
}

console.log("Pré-renderização concluída: " + new Set(paths).size + " rotas.");
