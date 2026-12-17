import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(resolve(process.cwd(), "src/styles/global.css"), "utf8");
const atelierCss = readFileSync(resolve(process.cwd(), "src/styles/atelier-preview.css"), "utf8");
const darkBlock = css.match(/:root\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
const lightBlock = css.match(/:root\[data-theme="light"\]\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";
const atelierLightBlock = atelierCss.match(/:root\s*\{([\s\S]*?)\n\}/)?.[1] ?? "";

function token(block, name) {
  const value = block.match(new RegExp("--" + name + ":\\s*(#[0-9a-fA-F]{6})"))?.[1];
  if (!value) throw new Error("Missing color token: " + name);
  return value;
}

function luminance(hex) {
  const channels = hex.slice(1).match(/.{2}/g).map((value) => parseInt(value, 16) / 255);
  const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(first, second) {
  const a = luminance(first);
  const b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

describe("Atelier Silver theme contrast", () => {
  it("keeps the approved lunar palette readable for normal text", () => {
    const background = token(atelierLightBlock, "bg");
    for (const name of ["text-primary", "text-secondary", "text-muted", "text-subtle", "accent"]) {
      expect(contrast(token(atelierLightBlock, name), background), name + " contrast").toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(token(atelierLightBlock, "accent-contrast"), token(atelierLightBlock, "accent"))).toBeGreaterThanOrEqual(4.5);
  });

  it.each([
    ["dark", darkBlock],
    ["light", lightBlock],
  ])("keeps normal text and semantic states readable in the %s theme", (_theme, block) => {
    const background = token(block, "bg");
    for (const name of ["text-primary", "text-secondary", "text-muted", "text-subtle", "accent", "success", "warning", "error", "info"]) {
      expect(contrast(token(block, name), background), name + " contrast").toBeGreaterThanOrEqual(4.5);
    }
    expect(contrast(token(block, "accent-contrast"), token(block, "accent"))).toBeGreaterThanOrEqual(4.5);
  });
});


describe("3D gallery dark theme", () => {
  it("uses dark theme surfaces and text tokens for discipline sections", () => {
    expect(atelierCss).toContain(':root[data-theme="dark"] .discipline-list {');
    expect(atelierCss).toContain(':root[data-theme="dark"] .discipline-card,');
    expect(atelierCss).toContain('background: var(--surface);');
    expect(atelierCss).toContain(':root[data-theme="dark"] .work-index--3d {');
    expect(atelierCss).toContain('color: var(--muted);');
  });
});


describe("3D feature section dark theme", () => {
  it("keeps the Blender feature section on graphite surfaces with readable text", () => {
    expect(atelierCss).toContain(':root[data-theme="dark"] .dark-section {');
    expect(atelierCss).toContain(':root[data-theme="dark"] .dark-section .three-d__statement {');
    expect(atelierCss).toContain(':root[data-theme="dark"] .dark-section .three-d__list strong {');
  });
});
