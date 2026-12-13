# V1.0.0 release QA acceptance checklist

**Purpose:** provide a repeatable, evidence-based release gate for the portfolio. A passing CI run, HTTP 200 response, or successful static build is not a substitute for browser-based acceptance.

**Current baseline:** `main` at `5c8d50d1e28b1c23dd20ba5482fe238d28a9b0dc` (13 Dec 2026; PR #131 integrated). Post-merge GitHub Actions CI #49163881384 and GitHub Pages build/deploy #49163881393 completed successfully on this exact commit. Vercel Production still points to an older commit and the Vercel check on the current commit reported a deployment rate limit. No production backend, Neon migration, or OCI upload/publish round-trip is confirmed.

## 1. Release evidence rules

For each check, record:
- result: `PASS`, `FAIL`, or `BLOCKED`;
- date/time and tested commit/deployment URL;
- browser and version, OS, viewport, and device class;
- evidence link (screenshot, short recording, test log, or sanitized request/response);
- issue number for every failure or blocker.

Do not mark a check PASS based only on source inspection or an automated DOM test when the behavior requires a real browser, GPU, assistive technology, or production service.

## 2. Frontend browser acceptance

| ID | Check | Acceptance criteria | Current status |
|---|---|---|---|
| FE-01 | Direct route loading | Home, work index, every published project detail, academic, experience, and lab pages load directly and after refresh; no unintended 404 or blank screen. | BLOCKED — browser QA not recorded |
| FE-02 | Navigation | Desktop and mobile navigation open/close correctly; active section is accurate; Escape closes overlays; focus remains usable. | BLOCKED — browser QA not recorded |
| FE-03 | Responsive layout | Test at 360, 390, 768, 1024, 1440 px widths; no horizontal overflow, clipped controls, or unreadable text. | BLOCKED — browser QA not recorded |
| FE-04 | Keyboard | All links, buttons, dialogs, galleries, and viewer controls are reachable; visible focus; logical order; no keyboard trap. | BLOCKED — browser QA not recorded |
| FE-05 | Reduced motion | Enable OS `prefers-reduced-motion: reduce`; nonessential motion is removed/reduced and no scroll/pin interaction blocks navigation. | BLOCKED — browser QA not recorded |
| FE-06 | Themes and contrast | Review light/dark themes (where supported), text contrast, focus contrast, disabled states, and error/success messages. | BLOCKED — browser QA not recorded |
| FE-07 | Contact form | Validate required fields, invalid email, pending, success, API unavailable, timeout, duplicate submission, and accessible announcements. | BLOCKED — production API unavailable/unconfirmed |
| FE-08 | Content and links | Check all project titles, descriptions, attribution, source links, social links, mail link, and external-link behavior; no placeholder claims. | BLOCKED — content review not recorded |
| FE-09 | SEO and crawler files | Confirm canonical, title/description, Open Graph, robots, sitemap, and route-specific metadata on the actual production deployment. | BLOCKED — current Vercel deployment is stale |
| FE-10 | Browser console/network | No uncaught exceptions, failed required assets, unexpected 4xx/5xx, or repeated warnings during core flows. | BLOCKED — browser QA not recorded |

## 3. Three.js / GLB acceptance

| ID | Check | Acceptance criteria | Current status |
|---|---|---|---|
| 3D-01 | WebGL startup | Viewer initializes on a supported desktop and mobile browser; clear fallback appears when WebGL/context creation fails. | BLOCKED — real browser/GPU test not recorded |
| 3D-02 | Canonical cube | `assets/cubo.glb` loads, is centered, framed, lit, and fully visible at landscape, square, and portrait aspect ratios. | BLOCKED — real browser/GPU test not recorded |
| 3D-03 | Camera resize | Resize/orientation changes preserve the model in frame; no clipping or sudden invalid camera position. | BLOCKED — real browser/GPU test not recorded |
| 3D-04 | Controls | Pointer/touch orbit and zoom work; keyboard arrows, +/-, and Home work; controls do not hijack page scrolling. | BLOCKED — real browser/GPU test not recorded |
| 3D-05 | GLB edge cases | Test missing URL, 404, invalid GLB, unsupported content, slow network, and oversized model; each fails safely with actionable feedback. | BLOCKED — real browser/GPU test not recorded |
| 3D-06 | Lifecycle | Navigate away/back and repeatedly open/close viewer; no persistent RAF loop, duplicate canvas, or unbounded GPU resource growth. | BLOCKED — real browser/GPU test not recorded |
| 3D-07 | Performance | Record model size, load time, FPS, draw calls, triangles, memory counters, and mobile behavior on representative hardware. | BLOCKED — device measurements not recorded |

## 4. Backend and operational acceptance

| ID | Check | Acceptance criteria | Current status |
|---|---|---|---|
| BE-01 | Public API | Production HTTPS health/readiness, CORS allowlist, rate limiting, and contact submission verified end-to-end. | BLOCKED — no production deployment confirmed |
| BE-02 | Admin isolation | Admin API reachable only via approved private path/SSH tunnel; no public proxy, DNS, or firewall exposure. | BLOCKED — infrastructure not confirmed |
| BE-03 | Database migration | Exact target branch/database identified; migrations 0004–0010 reviewed; backup restored into isolated DB; upgrade and rollback rehearsed; explicit approval recorded. | BLOCKED — Neon primary intentionally unchanged |
| BE-04 | Object storage | Private ingest and public-read publish buckets verified; IAM least privilege; no public ingest/listing; lifecycle/retention defined. | BLOCKED — OCI resources not confirmed |
| BE-05 | GLB publishing | Upload → validation → private ingest → approval/activation → checksum/size verification → public delivery → viewer load all pass. | BLOCKED — end-to-end infrastructure test not performed |
| BE-06 | Admin MFA | Private admin login, TOTP, replay rejection, one-time recovery code, logout revocation, backup and recovery procedures tested. | BLOCKED — production MFA not provisioned |
| BE-07 | Backup/restore | Encrypted backup, isolated restore, documented RPO/RTO, retention, and recovery ownership verified. | BLOCKED — operational evidence absent |
| BE-08 | Privacy and abuse | Contact retention/deletion, audit log retention, rate limits, abuse monitoring, and privacy notice aligned and tested. | BLOCKED — operational policy/evidence absent |

## 5. Publication and repository governance

| ID | Check | Acceptance criteria | Current status |
|---|---|---|---|
| REL-01 | GitHub Actions | Frontend CI, backend CI, and Pages deployment pass on the exact release commit. | PASS — main `5c8d50d1`; post-merge CI #49163881384 and Pages build/deploy #49163881393 passed. Backend CI was last green on prior backend SHA `fd03449` (#666); rerun backend CI on the release candidate before tagging. |
| REL-02 | Vercel Production | Production deployment uses the release commit; deployment state READY; domain and all smoke tests match the release. | BLOCKED — stale Production SHA; latest Vercel check rate-limited |
| REL-03 | Branch protection | `main` requires PR review/approval policy, required CI checks, and prohibits force-push/deletion. | BLOCKED — GitHub reports `main.protected=false` |
| REL-04 | Release artifact | Version/tag, changelog, rollback target, release notes, and verified production URL recorded. | BLOCKED — no V1.0.0 release tag |

## 6. Exit criteria

V1.0.0 may be declared only when:
1. All FE and 3D checks are PASS with browser/device evidence, or explicitly documented and approved deferrals that do not compromise core use or accessibility.
2. The published production frontend matches the reviewed release commit.
3. Backend, database, admin, and GLB workflows required by the published feature set pass in the intended production environment. If these capabilities are intentionally deferred, remove/disable claims and entry points that imply they are operational.
4. No critical/high security issue remains open; backup/restore and incident recovery are documented.
5. Branch protection and required checks are active.
6. A release tag and rollback plan are recorded.

## 7. Explicit non-actions

This checklist does not authorize production migrations, cloud provisioning, paid upgrades, secret changes, public Admin API exposure, or production deployment. Each requires its own reviewed plan and explicit authorization.
