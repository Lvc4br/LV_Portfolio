import { readFile } from "node:fs/promises";

describe("Vercel API routing", () => {
  it("sends health and all public API paths to the FastAPI function before SPA rewrites", async () => {
    const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url), "utf8"));
    const rewrites = config.rewrites;
    const health = rewrites.findIndex((rule) => rule.source === "/health" && rule.destination === "/api/index.py");
    const ready = rewrites.findIndex((rule) => rule.source === "/ready" && rule.destination === "/api/index.py");
    const apiRoot = rewrites.findIndex((rule) => rule.source === "/api" && rule.destination === "/api/index.py");
    const apiNested = rewrites.findIndex((rule) => rule.source === "/api/:path*" && rule.destination === "/api/index.py");
    const workSpa = rewrites.findIndex((rule) => rule.source === "/work/:area/:id" && rule.destination === "/index.html");

    expect(health).toBeGreaterThanOrEqual(0);
    expect(ready).toBeGreaterThan(health);
    expect(apiRoot).toBeGreaterThan(ready);
    expect(apiNested).toBeGreaterThan(apiRoot);
    expect(workSpa).toBeGreaterThan(apiNested);
  });
});
