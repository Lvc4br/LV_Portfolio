export function buildCanonicalUrl(siteUrl, path) {
  const origin = String(siteUrl || "").replace(/\/+$/, "");
  const pathname = path === "/" ? "/" : `/${String(path || "").replace(/^\/+/, "")}`;
  return `${origin}${pathname}`;
}
