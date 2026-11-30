import { describe, expect, it } from "vitest";
import { buildCanonicalUrl } from "./seo.js";

describe("buildCanonicalUrl", () => {
  it("uses the canonical site origin without a deployment asset base path", () => {
    expect(buildCanonicalUrl("https://luca-toniolo.vercel.app/", "/work/3d/handheld-console"))
      .toBe("https://luca-toniolo.vercel.app/work/3d/handheld-console");
  });

  it("keeps the root URL normalized", () => {
    expect(buildCanonicalUrl("https://example.com///", "/"))
      .toBe("https://example.com/");
  });

  it("normalizes paths with or without a leading slash", () => {
    expect(buildCanonicalUrl("https://example.com", "work/code"))
      .toBe("https://example.com/work/code");
  });
});
