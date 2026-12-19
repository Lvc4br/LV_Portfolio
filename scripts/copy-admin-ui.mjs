import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

if (process.env.VERCEL !== "1") {
  process.exit(0);
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "backend", "admin-ui");
const destination = path.join(root, "dist", "admin");
const files = ["index.html", "app.js", "styles.css"];

let apiBaseUrl = "";
const configuredApiBaseUrl = (process.env.ADMIN_API_BASE_URL || "").trim();
if (configuredApiBaseUrl) {
  const parsed = new URL(configuredApiBaseUrl);
  if (parsed.protocol !== "https:" || parsed.origin !== configuredApiBaseUrl.replace(/\/+$/, "")) {
    throw new Error("ADMIN_API_BASE_URL must be an HTTPS origin without a path");
  }
  apiBaseUrl = parsed.origin;
}

await rm(destination, { recursive: true, force: true });
await mkdir(destination, { recursive: true });
for (const file of files) {
  await cp(path.join(source, file), path.join(destination, file));
}
const publicConfig = [
  "window.LV_ADMIN_API_BASE_URL = " + JSON.stringify(apiBaseUrl) + ";",
  "window.LV_ADMIN_UPLOAD_ENABLED = false;",
  ""
].join("\n");
await writeFile(path.join(destination, "config.js"), publicConfig, "utf8");
