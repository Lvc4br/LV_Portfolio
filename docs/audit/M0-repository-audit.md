# M0 — Repository audit and implementation baseline

**Audit date:** 2026-12-15  
**Audited ref:** `main`  
**Audited commit:** `93d72986f4bd3d3707b8d981c557bb13759cd6fa`  
**Scope:** read-only inspection of repository metadata, recursive Git tree, application entry/routing, project catalog, design tokens, package scripts, CI workflow, deployment configuration, README and open pull requests.

> This document records what was observable in the repository at the audited commit. It is not a claim that the application was executed locally, that every route was visually inspected, or that production was smoke-tested during this audit.

## 1. Executive assessment

The repository already contains a substantial working foundation: React 19 + Vite 8, route-level lazy loading, a project catalog, image assets, direct Three.js usage, GSAP, automated tests, SEO/prerender scripts, GitHub Actions and deployment configuration.

The main challenge is not a lack of technology. It is **cohesion**: the current application has accumulated several generations of navigation, presentation patterns, data conventions and infrastructure. The approved LV Digital Works direction should therefore be implemented as a deliberate visual and information-architecture evolution, not as a cosmetic reskin or a wholesale rewrite.

### Current strengths

- Established React/Vite SPA with lazy-loaded pages and React Router.
- Project content is locally available and does not require a CMS to render.
- A broad media base exists: 72 files under `src/assets/` and 9 files under `public/` in the audited tree.
- Direct Three.js and GSAP dependencies are already present; no React Three Fiber or Drei dependency appears in `package.json`.
- Tests, lint, production build, prerendering and a GitHub Pages subpath build are part of CI.
- README explicitly distinguishes the public frontend from the un-deployed/unconnected FastAPI foundation and warns that project presentation does not imply a finished commercial product.
- Existing project-specific evidence and technical documentation can be reused after factual review.

### Main risks

1. The current route architecture and README describe a more fragmented portfolio than the approved compact architecture.
2. The project catalog mixes metadata, presentation content and imported media in one large JavaScript module; some projects also have separate breakdown/content files.
3. Existing status vocabulary (`Complete`, `In progress`, `Planned`, `Archive`) is not enough by itself to communicate both project progress and product maturity.
4. The global CSS is already a large accumulated stylesheet, with responsive overrides in a separate file. A new design system must avoid adding another competing layer of overrides.
5. The current theme includes a light/dark preference and a silver/titanium accent system. The approved direction currently calls for graphite and lunar white, with accent colors intentionally undecided.
6. Open PRs #193 and #194 form a stacked branch chain and are not based directly on `main`; they must be reconciled before integration into the redesign.
7. Visual QA, keyboard testing, real-device checks, WebGL testing and current production smoke results were not established by this read-only audit.

## 2. Repository inventory

### Repository and stack

| Item | Observed value |
|---|---|
| Repository | `Lvc4br/LV_Portfolio` |
| Visibility | Public |
| Default branch | `main` |
| Application | React 19 / React DOM 19 |
| Build tool | Vite 8 |
| Language | JavaScript (ES modules) |
| Routing | React Router DOM 7 |
| 3D | Three.js 0.187.0 |
| Motion | GSAP 3.15.1 and @gsap/react 2.1.2 |
| Styling | CSS; no Tailwind dependency |
| Tests | Vitest 5, Testing Library, jsdom |
| Quality | ESLint 10 |
| Image tooling | Sharp |
| Backend foundation | FastAPI present in repository; README says not deployed or connected to frontend |
| Production platform | Vercel, according to README |
| Alternative deployment | OCI planned; GitHub Pages legacy/alternate |

### Repository size and top-level structure

The recursive tree contained **352 entries** at the audited commit, including:

- `src/`: 177 files
- `src/assets/`: 72 files
- `public/`: 9 files
- `.github/workflows/`: 7 workflow files
- `docs/`: 38 documentation files

Top-level areas include `backend/`, `deploy/`, `infra/`, `scripts/`, `assets/`, `public/`, `src/`, and `docs/`, in addition to application/build configuration.

These counts describe tracked tree entries at the audited commit; they do not imply every asset is used by the current UI.

## 3. Application architecture and routes

### Observed application structure

- `index.html` is the browser entry document.
- `src/main.jsx` mounts the application.
- `src/App.jsx` composes the navigation, footer, route error boundary, route metadata and lazy-loaded page components.
- Pages and reusable components are split under `src/pages/` and `src/components/`.
- `src/data/projects.js` is the central local project catalog.
- `src/lib/` contains analytics, asset, API and viewer-related utilities.
- `src/styles/` contains global, responsive, journey, page and component styles.

### Current route inventory

| Route | Current purpose |
|---|---|
| `/` | Home |
| `/work` | Work/category index |
| `/work/3d` | 3D gallery |
| `/work/3d/:id` | 3D project detail |
| `/work/code` | Programming gallery |
| `/work/code/:id` | Code project detail |
| `/academic` | Academic journey |
| `/academic/tcc` | TCC page |
| `/experience` | Professional experience |
| `/lab` | Interactive materials lab |
| `/biblioteca-3d` | 3D asset library |
| `/curriculo` | Resume |
| `/privacidade` | Privacy |
| legacy aliases | `/3d`, `/programacao`, `/work/ux-ui` |

There is a route-level fallback to Not Found. Vercel rewrites project detail paths to the SPA entry and redirects selected legacy paths.

### Architecture decision for the redesign

The approved information architecture is intentionally simpler:

- Home
- Work/Explore (full catalog with filters)
- Work detail
- About (including process and experience anchors)
- Contact

This is a **target architecture**, not the current route map. Existing useful destinations (resume, privacy, 3D asset library and interactive lab) must be preserved, relocated, or linked contextually where appropriate; do not delete them merely to reduce the primary navigation. Legacy URLs need explicit redirects or compatible route handling to avoid breaking external links and search indexing.

## 4. Project catalog and content model

The catalog file contains 27 identifiable project IDs in the audited source:

`atem-mini-pro`, `handheld-console`, `colosseum`, `jewelry`, `coca-cola-bottle`, `planetary-scene`, `laser-study`, `ice-cream-panda`, `pizzeria-site`, `java-fundamentals-etec`, `tcc-etec`, `nexo-analytics`, `java-lab`, `sfi`, `universal-cicd`, `nsa-2`, `portal-cps-web`, `engineering-platform`, `collaboration-platform`, `ged-engineering-documents`, `diagnostics`, `estufa-inteligente`, `mouse-target`, `galeria-fotos`, `game-tabuada`, `aprendizado-escolar-2025`, `csharp-learning`.

Explicit status fields observed in the catalog include:

| Existing status | Count of explicit occurrences |
|---|---:|
| Complete | 11 |
| In progress | 12 |
| Planned | 3 |
| Archive | 1 |

Some records may omit explicit status. Counts above are literal status-field occurrences, not a quality or maturity assessment.

### Existing conventions observed

- Project records include identifiers, title, category, area, disciplines/specialties, status, tools, description, media and case-study content.
- Many images are statically imported from `src/assets/`.
- Some project evidence is stored in separate modules (for example, ATEM, Planetary Scene, Engineering Platform and other breakdown/history files).
- The catalog exports ordering helpers and a single `projects` collection.

### Required evolution

Do not replace the current catalog in one pass. Introduce and validate a normalized presentation contract while preserving existing fields during migration.

The future model should separate:

- **Identity:** stable ID, slug, title, type, categories and year.
- **Lifecycle:** progress status, maturity/evidence level and visibility as distinct dimensions.
- **Editorial presentation:** featured flag, collection, cover, thumbnail, gallery and media captions.
- **Narrative content:** flexible sections, not mandatory Problem/Solution/Result for every creative work.
- **Technical evidence:** role, tools, architecture, modules, tests, topology, materials, performance and limitations only when supported.
- **Links:** live demo, repository, documentation and downloads.
- **SEO:** title and description.

Project-specific templates should share a common design system but not force 3D artwork, software, Technical Art, experiments and academic case studies into identical page layouts.

## 5. Visual system baseline

### Current tokens and styling

The current `src/styles/global.css` defines a dark palette with graphite backgrounds, layered charcoal surfaces, titanium/silver accents, semantic status colors, viewer-specific tokens, Manrope and IBM Plex Mono. It imports the fonts from Google Fonts.

The global layout currently uses a maximum content width of 1240px, a 40px desktop outer gutter (with mobile overrides), a two-column section heading pattern and broad section padding. Responsive overrides are maintained in `src/styles/responsive.css`.

### Gap against the approved direction

The existing visual foundation is adjacent to the intended direction but should not be assumed to be the finished LV Digital Works design system.

Approved principles to preserve:

- Digital Atelier is the dominant identity.
- Technology Lab provides experimentation and technical expression.
- Digital Exhibition organizes and narrates the work.
- Graphite and lunar white remain the approved palette for now.
- Accent colors remain undecided.
- Monogram, proprietary graphics and editorial identifiers should be restrained and systematic.
- Motion should be selective, respect reduced motion and never hijack scrolling.

### Design-system work required in M3

Define a single source of truth for:

1. Typography roles and responsive type scale.
2. Editorial grid, max-widths, columns, gutters and spacing.
3. Graphite/lunar-white surface and contrast tokens.
4. Borders, separators, image frames and metadata.
5. Buttons, links, navigation, project labels and focus states.
6. Image aspect-ratio rules and crop behavior.
7. Motion durations/easing and reduced-motion behavior.
8. Breakpoints and mobile composition rules.

Avoid broad new overrides in `global.css` until existing styles and component ownership have been mapped.

## 6. Build, test, CI and deployment

### Available package scripts

- `npm run dev`
- `npm run build` (Vite build plus route prerender script)
- `npm run lint`
- `npm test`
- `npm run preview`
- `npm run optimize:images`
- `npm run smoke:production`
- `npm run deploy:oci`

### CI workflow observed

`.github/workflows/ci.yml` runs on pushes to `main` and selected pull-request events. It installs with `npm ci`, runs dependency audit checks, lint, tests, production build and a GitHub Pages subpath build with generated-output assertions.

Other workflows exist for backend CI, GitHub Pages deployment, OCI deployment, production smoke checks and Terraform validation. Their current enablement, secrets, environment configuration and successful execution were not exhaustively validated in this audit.

### Validation boundary

This audit inspected configuration and repository content through GitHub. It did **not** run `npm ci`, tests, lint, build, browser automation, Lighthouse, WebGL checks or production smoke HTTP. CI history and production availability must be checked against fresh run/deployment evidence before release decisions.

The README itself correctly states that the HTTP smoke test does not replace visual QA, keyboard/accessibility review, or real-browser WebGL testing.

## 7. Open pull requests and integration risk

At the audit time, the repository exposed two relevant open draft PRs:

| PR | State | Base | Head | Audit note |
|---|---|---|---|---|
| #193 — restore professional responsive footer | Open, draft | `feat/planetary-evidence-breakdown` | `fix/restore-professional-footer-layout` | Not based directly on `main`; changes footer markup/styles and adds a structural test. |
| #194 — curate homepage and spotlight the TCC | Open, draft | `fix/restore-professional-footer-layout` | `feat/homepage-project-curation-tcc-highlight` | Stacked on #193; changes Home highlights and adds a selection test. |

Both are unmerged. PR #194 depends on the footer branch as its base; it is not an independent main-based PR. The #193 discussion includes a Vercel deployment failure reporting the Free plan daily deployment limit. This is an infrastructure quota issue, not evidence of a source-code build failure.

### Required handling

- Do not merge either PR automatically as part of the redesign.
- Review their intent and useful changes against the approved LV Digital Works architecture.
- Rebase/recreate only the changes that remain valid, on a dedicated branch from the intended base.
- Keep PRs small, with explicit scope and independent validation.
- Preserve the protected-main workflow; no direct commits to `main`.

## 8. Prioritized findings

| Priority | Finding | Consequence | Planned response |
|---|---|---|---|
| P0 | Stacked open PRs are not based on main | Integration and preview state can be confusing | Reconcile before implementation branches depend on them |
| P0 | No fresh full QA evidence in this audit | Cannot claim redesign is ready or visually validated | Establish reproducible local/CI/browser QA |
| P1 | Current route map is broader and differently grouped than target IA | Navigation may feel fragmented | Map routes and preserve legacy URLs during IA migration |
| P1 | Project data mixes metadata, media and long-form content | Harder to maintain templates and filters | Add a backward-compatible schema and validation |
| P1 | Large global and responsive CSS layers | New design can accumulate conflicting overrides | Audit component/style ownership and introduce tokens incrementally |
| P1 | Progress and maturity are not separate concepts | Risk of overstating prototype readiness | Add explicit lifecycle and maturity fields |
| P2 | Current font and visual tokens are inherited from earlier identity | Inconsistent editorial hierarchy | Evaluate type system and grid in high-fidelity prototypes |
| P2 | Media inventory does not yet equal an editorially curated image set | Weak or repetitive project covers | Audit image quality, rights, aspect ratios and relevance per project |
| P2 | Existing lab/asset-library features are outside the new primary IA | Useful work could be hidden or lost | Retain as contextual collections/tools, not necessarily top-level nav |

## 9. M0 exit criteria

| Criterion | State |
|---|---|
| Repository identity, stack and default branch identified | Done |
| Recursive repository inventory captured | Done |
| Application entry and route map inspected | Done |
| Project catalog conventions inspected | Done |
| Design token and responsive CSS baseline inspected | Done |
| Package scripts and primary CI workflow inspected | Done |
| Open PR integration risks recorded | Done |
| Full visual review on desktop/mobile | Pending |
| Local install, lint, tests and build on audited HEAD | Pending |
| Current production smoke and browser checks | Pending |
| Per-project asset/evidence curation audit | Pending |

**M0 status: repository baseline documented; M0 is not fully closed until the pending validation and visual review are completed.**

## 10. Recommended next milestones

1. **M0 completion:** run the project locally or in an equivalent reproducible environment; confirm lint/tests/build; inspect the current site at desktop and mobile sizes; verify key public routes and WebGL viewer behavior.
2. **M1 — Positioning and information architecture:** translate the approved LV Digital Works strategy into page-level content hierarchy, navigation and user journeys. Resolve legacy route preservation.
3. **M2 — Content and data contract:** audit each project for factual status, maturity, role, media and evidence; define a backward-compatible schema and templates.
4. **M3 — Design system and high-fidelity prototypes:** create and review Home, Work, project detail variants, About and Contact before broad implementation.
5. **M4–M8:** foundation, Home/catalog, project presentation, About/Contact, and release QA as previously planned.

---

## Design direction reference

This audit does not reopen the approved creative decisions:

- **LV Digital Works** is a personal portfolio with studio-level presentation, not a claim of a constituted studio/team.
- Identity is the hybrid of **Digital Atelier + Technology Lab + Digital Exhibition**.
- Atelier leads; Lab experiments; Exhibition curates and presents.
- Graphite and lunar white are the current palette; accent colors remain open.
- The monogram and spatial signature remain design studies until validated in the actual interface.
- Editorial composition, authentic project evidence, performance, accessibility and honest maturity labels take precedence over decorative effects.
