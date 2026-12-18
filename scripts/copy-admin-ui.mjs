import { cp, mkdir, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

if (process.env.VERCEL !== "1") {
  process.exit(0);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "backend", "admin-ui");
const destination = path.join(root, "dist", "admin");
const files = ["index.html", "app.js", "styles.css", "config.js"];

await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
for (const file of files) {
  await cp(path.join(source, file), path.join(destination, file));
}
