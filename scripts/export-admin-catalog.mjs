import { createServer } from "vite";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const server = await createServer({
  configFile: resolve(root, "vite.config.js"),
  root,
  server: { middlewareMode: true },
  appType: "custom",
});

try {
  const { projects } = await server.ssrLoadModule("/src/data/projects.js");
  if (!Array.isArray(projects) || projects.length === 0) {
    throw new Error("O catálogo editorial não foi carregado ou está vazio.");
  }

  const seen = new Set();
  const records = projects.map((project) => {
    const slug = String(project.id || "").trim();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || seen.has(slug)) {
      throw new Error(`Slug ausente, inválido ou duplicado no catálogo: ${slug || "(vazio)"}`);
    }
    seen.add(slug);

    return {
      slug,
      title: String(project.title || "").trim(),
      description: String(project.description || ""),
      category: String(project.category || ""),
      image_url: "",
      published: false,
      number: String(project.number || ""),
      area: project.area === "3d" ? "3d" : "code",
      status: ["Complete", "In progress", "Planned", "Archive", "Unspecified"].includes(project.status)
        ? project.status
        : "Unspecified",
      image_alt: String(project.imageAlt || ""),
      disciplines: Array.isArray(project.disciplines) ? project.disciplines : [],
      specialties: Array.isArray(project.specialties) ? project.specialties : [],
      tools: Array.isArray(project.tools) ? project.tools : [],
      // Local Vite image imports stay in the public editorial catalogue. The
      // admin import must not persist build-time URLs or broken source paths.
      gallery: [],
      case_study: Array.isArray(project.caseStudy) ? project.caseStudy : [],
      video: project.video && typeof project.video === "object" ? project.video : null,
      code_sample: project.codeSample && typeof project.codeSample === "object" ? project.codeSample : null,
      visual: String(project.visual || ""),
      visual_label: String(project.visualLabel || ""),
      gallery_label: String(project.galleryLabel || ""),
      gallery_notice: String(project.galleryNotice || ""),
      source_notice: String(project.sourceNotice || ""),
      repository_url: String(project.repositoryUrl || ""),
      repository_label: String(project.repositoryLabel || ""),
      prototype_file: String(project.prototypeFile || ""),
      model_url: String(project.modelUrl || ""),
    };
  });

  if (records.some((item) => !item.title || !item.description)) {
    throw new Error("Todos os projetos precisam ter título e descrição antes da exportação.");
  }

  const output = resolve(root, "backend/catalog/source-catalog.json");
  await mkdir(dirname(output), { recursive: true });
  await writeFile(output, `${JSON.stringify({ schema_version: 1, generated_from: "src/data/projects.js", projects: records }, null, 2)}\n`, "utf8");
  process.stdout.write(`Catálogo exportado: ${records.length} projetos -> backend/catalog/source-catalog.json\n`);
} finally {
  await server.close();
}
