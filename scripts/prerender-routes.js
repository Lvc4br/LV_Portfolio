import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { ptBRProjectContent } from "../src/data/ptBRProjectContent.js";

const siteUrl = (process.env.VITE_SITE_URL || "https://luca-toniolo.vercel.app").replace(/\/+$/, "");
const sitemap = await readFile(new URL("../public/sitemap.xml", import.meta.url), "utf8");
const template = await readFile(new URL("../dist/index.html", import.meta.url), "utf8");
const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^<]+<\/loc>/g)]
  .map(([entry]) => entry.replace(/^<loc>https?:\/\/[^/]+/, "").replace(/<\/loc>$/, "") || "/");

const pageMetadata = {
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
  const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`<meta\\b(?=[^>]*\\b${attribute}="${escapedKey}")[^>]*>`, "s");
  const replacement = `<meta ${attribute}="${key}" content="${escapeHtml(content)}" />`;
  if (!pattern.test(html)) throw new Error(`Meta tag ausente: ${attribute}=${key}`);
  return html.replace(pattern, replacement);
}

function renderMetadata(path) {
  const projectMatch = path.match(/^\\/work\\/(3d|code)\\/([^/]+)$/);
  let metadata = pageMetadata[path];

  if (projectMatch) {
    const [, area, id] = projectMatch;
    const project = ptBRProjectContent[id];
    if (!project?.title || !project?.description) {
      throw new Error(`Conteúdo pt-BR ausente para a rota ${path}`);
    }
    metadata = {
      title: `${project.title} — Luca Toniolo`,
      description: project.description,
    };
  }

  if (!metadata) throw new Error(`Rota do sitemap sem metadados: ${path}`);

  const canonical = `${siteUrl}${path === "/" ? "/" : path}`;
  let html = template.replace(/<title>[\\s\\S]*?<\\/title>/, `<title>${escapeHtml(metadata.title)}</title>`);
  html = replaceMeta(html, "name", "description", metadata.description);
  html = replaceMeta(html, "name", "robots", "index, follow, max-image-preview:large");
  html = replaceMeta(html, "property", "og:title", metadata.title);
  html = replaceMeta(html, "property", "og:description", metadata.description);
  html = replaceMeta(html, "property", "og:url", canonical);
  html = replaceMeta(html, "name", "twitter:title", metadata.title);
  html = replaceMeta(html, "name", "twitter:description", metadata.description);

  const canonicalPattern = /<link\\b(?=[^>]*\\brel="canonical")[^>]*>/s;
  if (!canonicalPattern.test(html)) throw new Error("Link canonical ausente no HTML base.");
  html = html.replace(canonicalPattern, `<link rel="canonical" href="${escapeHtml(canonical)}" />`);
  return html;
}

for (const path of new Set(paths)) {
  const html = renderMetadata(path);
  const outputPath = path === "/" ? join("dist", "index.html") : join("dist", path.slice(1), "index.html");
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, html, "utf8");
  console.log(`Pré-renderizado: ${path}`);
}

console.log(`Pré-renderização concluída: ${new Set(paths).size} rotas.`);
