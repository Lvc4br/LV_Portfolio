# Portfolio project evidence audit

Date: 2026-11-23
Branch reviewed: `feat/portfolio-experience-upgrade`
Reviewed HEAD: updated after source-attribution and project-detail improvements; see current branch head in PR #9.

This audit separates what is visible in the portfolio from what is verifiable in the linked source repositories. It is intentionally conservative: a screenshot or a repository link alone does not prove that a feature is implemented.

## Ice Cream Panda — source-link mismatch to resolve

The portfolio data currently presents the project as **Ice Cream Panda** and links to:

- https://github.com/Lvc4br/Projetos-PW-ETEC

The repository's current README and tree identify its documented project as **Sorveteria**, with pages `index.html`, `Cardapio.html`, `Feed.html`, `Sobre.html`, styles, images and JavaScript modules. The README describes it as a collaborative, static educational front-end and explicitly says there is no documented backend or persistent order database.

Verified JavaScript modules include:

- `Sorveteria/js/App.js`: slider navigation, thumbnail state, autoplay disabled for reduced-motion preference, responsive menu open/close and Escape handling.
- `Sorveteria/js/Filter.js`: category filters, `aria-pressed` state, transition handling and reduced-motion support.
- `Sorveteria/js/ProductModal.js`: accessible product details dialog, keyboard activation, payment-method selection UI and focus restoration.
- `Sorveteria/js/Feed.js`: client-side post/comment interface. This does not establish server persistence.

**Action required:** confirm whether the Ice Cream Panda screenshots are from this Sorveteria repository, whether the project was renamed, or whether a different repository should be linked. Do not imply that the linked source proves the Ice Cream Panda screenshot until this is reconciled. Do not describe the site as a production e-commerce system.

Source evidence:
- https://github.com/Lvc4br/Projetos-PW-ETEC
- https://github.com/Lvc4br/Projetos-PW-ETEC/tree/main/Sorveteria/js

## Java Fundamentals (ETEC)

The portfolio links to https://github.com/Lvc4br/ETEC-Desenvolvimento-de-Sistemas and labels the work as an academic archive of Java console exercises.

Verified repository structure includes `java/listaA`, `java/listaD`, `java/listaF` and additional exercise folders. A1.java imports `java.util.Scanner`, reads four numeric grades, calculates their arithmetic mean and prints the result. This supports the portfolio's claims about console input, variables, arithmetic and introductory program structure.

A browser-only HTML/CSS/JavaScript sandbox cannot execute Java source code. Any browser interaction inspired by a Java exercise must be labeled as a **Java logic demonstration / JavaScript adaptation**, not as execution of Java itself, unless a Java runtime is actually integrated.

Source evidence:
- https://github.com/Lvc4br/ETEC-Desenvolvimento-de-Sistemas
- https://github.com/Lvc4br/ETEC-Desenvolvimento-de-Sistemas/blob/main/java/listaA/A1.java

## Recommended presentation improvements

1. Resolve the Ice Cream Panda repository/screenshot identity before expanding its case study.
2. For Sorveteria, present the verified slider, filters and accessible product dialog as concrete front-end interactions, while stating that the repository does not document backend or persistent ordering.
3. For Java, show a short source excerpt and explain the input → calculation → output flow. Keep Java source distinct from browser-executable JavaScript demos.
4. Add real screen recordings or GIFs only after capturing the actual project running; do not synthesize recordings and present them as original evidence.
5. Preserve repository attribution and collaborator context where relevant.

## Current implementation boundary

The portfolio's generic CodePlayground contains editable HTML/CSS/JavaScript demonstrations. These are portfolio teaching samples, not embedded builds of the linked Ice Cream Panda or Java repositories. The distinction should remain explicit in copy and UI.


## Follow-up implementation on the portfolio branch

- The Ice Cream Panda page no longer exposes the Sorveteria group repository as if it were a verified source for the displayed screenshots. The page now shows a transparent source note until the correct repository relationship is confirmed.
- The Java Fundamentals detail page now displays an excerpt aligned with the original `java/listaA/A1.java` console exercise, including four prompts, four Scanner inputs, arithmetic mean calculation and output. The page explicitly says this source is for inspection and is not executed in the browser playground.
- The playground introduction and examples now state that they are illustrative HTML/CSS/JavaScript exercises, not embedded builds of the complete linked projects. The catalogue sample uses generic sample-card names rather than implying the Ice Cream Panda and Java repositories are running inside the iframe.
- Automated tests cover the Java source excerpt, the withheld unverified Ice Cream Panda repository link, and the playground/project boundary.

## Remaining release blockers

The branch still needs a successful CI run on its latest commit and visual QA in a real browser at desktop and mobile sizes. The Figma file still has no authored frames because the Figma MCP call limit was reached. The repository currently contains 73 raster image assets and two MP4 videos, but no GIFs or 3D model files (GLB/glTF/OBJ/FBX/STL). Do not label the project release-ready until these external/visual deliverables are addressed or explicitly accepted as deferred.


## SEO and crawler readiness follow-up

- The canonical URL, Open Graph URL/image, and Twitter image now point directly to the verified production origin, so social metadata does not depend on a Vercel environment variable being present at build time.
- The document declares index/follow crawler behavior and a large-image preview preference.
- `public/robots.txt` allows public crawling and references the sitemap.
- `public/sitemap.xml` lists the home page, work indexes, and currently published project detail routes. The planned TCC placeholder is excluded.
- The sitemap and robots file are static assets and still require a successful deployment plus an external HTTP check to confirm their published responses.

## Current remaining release blockers

1. Populate the Figma file with authored foundations, components, desktop/mobile frames, and prototype connections; the current Figma document is only a handoff target because the MCP Starter call limit blocked authoring.
2. Add verified, original 3D model assets and real project captures/GIFs where they add proof. Do not substitute generated or placeholder media for authored work.
3. Confirm the Ice Cream Panda repository/project identity before restoring a source link or expanding its case study.
4. Perform browser-based visual QA at desktop and mobile breakpoints, including both themes, keyboard navigation, reduced motion, real Three.js/WebGL behavior, and the published contact form.
5. Confirm the SEO files are served correctly from the production deployment and that the production domain remains canonical.

CI passing is necessary but does not replace these visual, content, and deployment checks.


## Route-level SEO follow-up (2026-11-23)

- Added client-side route metadata for the home page, work index, 3D index, code index, and individual project detail routes: document title, meta description, Open Graph title/description/URL, Twitter title/description, and canonical URL.
- Unknown paths and invalid project IDs receive `noindex, follow` rather than being advertised as valid portfolio pages.
- Expanded the static sitemap to include the published project detail routes (including in-progress and archive entries) while excluding the planned TCC placeholder.
- Added route metadata regression tests. Latest verified CI: 12 test files and 58 tests passed; ESLint and production build passed; Vercel deployment status succeeded.
- Limitation: this is a client-rendered SPA. Route metadata is updated after JavaScript executes; the static HTML still provides the home-page fallback metadata. A future prerender/SSR step would improve metadata delivery to crawlers that do not execute JavaScript.

## Latest validation snapshot

- Branch head at time of this update: `4548b925aa09906f5672b84dc604b210ee4974c2` (SEO metadata and tests).
- PR #9 remains draft/open and unmerged; `main` remains unchanged.
- The sitemap expansion and the latest CI workflow changes are subsequent commits; use the current PR head and latest run rather than this historical snapshot.


## Dependency security audit (2026-11-23)

A non-blocking `npm audit --json` report and a separate `npm audit --omit=dev --json` production-only report were added to CI so development-tool risk is distinguished from runtime dependency risk without hiding build/test results. Dependabot checks npm and GitHub Actions updates weekly. The latest audit snapshot reports **5 advisories in development tooling: 3 moderate and 2 high**, with no critical findings. The separate production-only audit reports **0 vulnerabilities in runtime dependencies**. npm reports a non-breaking fix path available for each affected development package; no `--force` upgrade has been applied.

| Package | Severity | Resolved version in lockfile | Advisory / affected range |
|---|---:|---:|---|
| `@eslint/config-array` | Moderate | 0.23.5 | Dependency chain through minimatch |
| `eslint` (direct) | Moderate | 10.11.0 | Dependency chain through minimatch |
| `minimatch` | Moderate | 10.2.6 | [GHSA-g3hv-75wg-m249](https://github.com/advisories/GHSA-g3hv-75wg-m249), affected `>=7.0.0 <11.0.1` |
| `vite` (direct) | High | 8.3.1 | [GHSA-698v-4r3x-3vcv](https://github.com/advisories/GHSA-698v-4r3x-3vcv), [GHSA-r825-w8mm-5pxw](https://github.com/advisories/GHSA-r825-w8mm-5pxw), [GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm), [GHSA-9jrq-w75r-8gcw](https://github.com/advisories/GHSA-9jrq-w75r-8gcw), [GHSA-rq7h-c2jc-7f22](https://github.com/advisories/GHSA-rq7h-c2jc-7f22), [GHSA-vfpm-58rq-9qcg](https://github.com/advisories/GHSA-vfpm-58rq-9qcg), affected `8.3.0–8.3.2` |
| `zod` | High | 4.6.5 | [GHSA-mrhx-c7xc-m3w5](https://github.com/advisories/GHSA-mrhx-c7xc-m3w5), affected `<4.6.6` |

**Remediation:** update the lockfile with a normal `npm audit fix` (without `--force`), inspect the resulting dependency diff, then rerun lint, all tests, and the production build. Verify Vite's development server and preview behavior after updating. The production-only audit result must be read from the latest CI run before concluding whether deployed runtime dependencies are affected. Until the development-tool advisories are remediated, the repository still carries avoidable build/developer-environment risk. The latest production-only audit is clean, so the current report does not identify a vulnerable runtime dependency in the deployed application.

## Accessibility regression coverage

- Added automated checks that the responsive navigation exposes its expanded state, closes with Escape, and closes after selecting a destination.
- Existing tests cover contact form validation, pending/success/error states, gallery keyboard controls, and the 3D viewer's fallback and controls. Real browser and assistive-technology QA remains necessary.


## Latest branch verification (2026-11-23)

- HEAD `1689e5821e39dc30fe484ddc845c2f9393583e4e` was checked against GitHub Actions: CI run [45232313295](https://github.com/Lvc4br/LV_Portfolio/actions/runs/45232313295) completed successfully.
- PR #9 remains open and draft, unmerged. The latest PR metadata reports `mergeable=true`; the earlier transient `mergeable=false` state is no longer reported.
- The recent accessibility refinements include touch-target/focus styles, a live character counter and form-feedback region, and hiding the decorative project-card arrow from assistive technology.
- CI success does not replace browser-based responsive, WebGL, assistive-technology, or visual QA. The Figma deliverable, actual portfolio GLB assets, project evidence media, and Ice Cream Panda source verification remain outstanding.


## Continuation checkpoint (2026-11-23, 19:34 BRT)

- Current branch HEAD: `b663bdd86404a567bab8a8634da7c18d32b90aed`.
- Latest CI run [45233873117](https://github.com/Lvc4br/LV_Portfolio/actions/runs/45233873117) completed successfully for that exact HEAD.
- The preceding ProjectGrid image/accessibility commit `b27cf62e4ba3c558db1beea0b512a6d573a99cdd` also passed CI in run [45233466100](https://github.com/Lvc4br/LV_Portfolio/actions/runs/45233466100).
- PR #9 remains open and draft; it is not merged. The base branch `main` was not changed.
- The README documents a StackBlitz import URL for the feature branch, but this external preview has not been verified by the user. Do not present it as a working live preview. The prior Vercel preview attempt was rate-limited; no new successful deployment has been confirmed.
- The separate `Lvc4br/Biblioteca-Blender` repository was inspected, including its current tree and older commits. Its versioned content contains only a README; no `.blend`, `.glb`, `.gltf`, texture, or other model asset was found. Its README itself says the models are not stored there currently.
- Consequently, no original Blender model has yet been exported or integrated. The viewer and GLTF loading path are implemented, but real portfolio models remain blocked on receiving the source files (or a different repository/archive that actually contains them).
- Figma remains a handoff file without authored frames because the available Figma MCP call limit was reached. The HTML prototype is not a substitute for the requested editable Figma design.

### Next actions

1. Receive the original `.blend` files or a ZIP (or the correct repository URL); inventory and verify ownership/licensing before conversion.
2. Export selected assets to optimized GLB, preserve source files, test material/texture fidelity and mobile performance, then connect verified model URLs to the relevant project pages.
3. Establish a preview URL that can actually be opened and verified; do not rely on untested StackBlitz/CodeSandbox links or bypass provider rate limits.
4. Resume editable Figma authoring when the tool limit permits, then complete real-browser desktop/mobile QA and project evidence capture.


## Blender archive access continuation (2026-11-23)

- Corrected asset-source location: the Blender projects are organized inside the release archive `3d.7z`, under folders such as `3d/coliseu/arquivo.blend`, rather than in the ordinary Git tree.
- Release asset identified: `https://github.com/Lvc4br/Biblioteca-Blender/releases/download/v1.0.0/3d.7z` (~51 MB).
- Added `docs/BLENDER-LIBRARY-IMPORT-WORKFLOW.md` describing inventory, preview, selection, export and QA.
- Attempted to download the release archive from the working container; network DNS resolution for `github.com` was unavailable. Blender and 7z extraction tools are also not installed in this container. No archive extraction or model export is claimed.
- CI run [45309220594](https://github.com/Lvc4br/LV_Portfolio/actions/runs/45309220594) passed on commit `ec71c830c992d6661a9ac289fe20639d58d16216`.
- PR #9 remains draft/open and unmerged; `main` is unchanged.
