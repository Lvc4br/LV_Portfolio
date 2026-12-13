# Production HTTP smoke check

The public portfolio has a lightweight HTTP smoke test that can be run manually or daily through GitHub Actions.

## Run locally

Requires Node.js 24 or newer:

```bash
node scripts/smoke-production.mjs
```

To check another origin:

```bash
SMOKE_BASE_URL=https://example.com node scripts/smoke-production.mjs
```

## What it checks

- Production home page and document title.
- JavaScript and CSS entry assets referenced by the home page.
- `robots.txt` and its Sitemap directive.
- `sitemap.xml` parsing and HTTP 200 for every same-origin URL listed.
- The public sample GLB endpoint and its `model/gltf-binary` content type.
- A deliberately unknown route returns HTTP 404.

The script reports each HTTP result and exits non-zero on failure. It does not execute browser JavaScript, validate visual layout, parse/render the GLB in WebGL, submit the contact form, or replace manual accessibility/performance testing.

## GitHub Actions

Workflow: `.github/workflows/production-smoke.yml`

- Runs daily at 12:17 UTC.
- Can be started manually from Actions → Production HTTP smoke.
- Manual runs accept an optional base URL.
- The workflow checks the current `main` branch and uses Node.js 24.
