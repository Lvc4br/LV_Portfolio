import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const resumeCss = readFileSync(resolve(process.cwd(), "src/styles/resume.css"), "utf8");
const globalCss = readFileSync(resolve(process.cwd(), "src/styles/global.css"), "utf8");

describe("resume and shared page styles", () => {
  it("keeps curriculum lists visible despite the global list reset", () => {
    expect(resumeCss).toMatch(/\.resume-page__section\s*>\s*ul\s*\{[^}]*list-style:\s*disc/s);
    expect(resumeCss).toMatch(/\.resume-page__skill\s+ul\s*\{[^}]*list-style:\s*disc/s);
  });

  it("provides an A4 print stylesheet and hides interactive site chrome", () => {
    expect(resumeCss).toContain("@media print");
    expect(resumeCss).toContain("size: A4");
    expect(resumeCss).toMatch(/\.skip-link/);
    expect(resumeCss).toMatch(/\.resume-page__print/);
  });

  it("preserves the privacy preference control styles imported by the privacy page", () => {
    expect(resumeCss).toContain(".privacy-analytics-control");
    expect(resumeCss).toContain("@media (max-width: 480px)");
  });

  it("does not globally suppress native scrollbars", () => {
    expect(globalCss).not.toMatch(/html\s*,\s*body\s*,\s*\*\s*\{[^}]*scrollbar-width:\s*none/s);
    expect(globalCss).not.toMatch(/::-webkit-scrollbar\s*\{\s*display:\s*none/s);
  });
});
