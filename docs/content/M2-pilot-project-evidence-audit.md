# M2 — Pilot Project Evidence Audit

**Review date:** 2026-12-15  
**Purpose:** establish a factual baseline for the first four project records before any catalog migration.  
**Sources:** current `main` catalog and content modules, plus the linked source repositories and their current READMEs. This is a documentation audit, not an independent execution, visual review, or institutional approval.

## 1. Executive findings

The four pilot projects are suitable representatives for the content model because they exercise distinct presentation needs:

- **Planetary Scene:** authored 3D artwork with a gallery and a technical breakdown whose limits are explicit.
- **Engineering Platform:** software/engineering case study with substantial versioned documentation and strict validation caveats.
- **NSA 2.0 + Portal CPS:** academic proposal spanning two distinct prototypes/repositories, with formal academic approval still pending.
- **Laser Interaction Study:** visual experiment with rendered stills and a video asset; should be presented as an experiment, not a production technical-art tool.

No project should be migrated by merely translating `Complete` or `In progress` into maturity. The evidence below supports different maturity judgments and remaining gaps.

## 2. Planetary Scene

**Current catalog record**
- ID: `planetary-scene`
- Legacy status: `Complete`
- Current portfolio tier: `study`
- Tool listed: Blender
- Gallery: 8 media items — six scene renders, one material study, one wireframe study.
- Existing page: `src/data/planetaryBreakdown.js`.

**What is supported**
- The portfolio contains a coherent series of planetary compositions exploring scale, light, shadow and framing.
- A separate material image and a separate wireframe image are included.
- The current breakdown explicitly says the wireframe image does not prove polygon density, optimized topology or a retopology workflow.
- The current breakdown explicitly says no production scene files are linked for inspecting shader nodes, UVs, modifiers or geometry.
- The current breakdown does not document Blender version, render engine, render settings, polygon counts, texture resolution or render times.

**Recommended normalized classification**
- `type: artwork`
- Categories: `3d`, `environment`, `materials-lighting`, `composition` (apply only labels actually represented in the published content).
- `lifecycle.status: completed`
- `lifecycle.maturity: documented`
- `visibility: public`
- Editorial tier: `study`.

**Recommended presentation**
- Lead with the strongest existing authored render, not the material/wireframe evidence.
- Keep the eight-item gallery grouped into composition, material and wireframe evidence.
- Keep the technical breakdown as an evidence panel with explicit limits.
- Do not add a fabricated topology breakdown or claims about render pipeline/performance.

**Outstanding verification**
- Confirm the actual Blender project file exists and can be shared; if not, keep the case study image-based.
- Confirm image exports and original source assets are still present in the repository.
- Review the renders visually for consistent crop, resolution and color treatment before selecting the cover.

## 3. Engineering Platform

**Current catalog record**
- ID: `engineering-platform`
- Legacy status: `In progress`
- Current portfolio tier: `flagship`
- Tools listed: C++, CMake, CAD and computational geometry.
- Source repository: https://github.com/Lvc4br/engineering-platform
- The source README describes the project as personal and independent, not an EGT Engenharia product or initiative.

**Evidence available in the source repository**
- A project README, product vision, roadmap, architecture decisions, module documentation, quality register, threat model, validation corpora and dated state reports.
- The 14/12/2026 module snapshot distinguishes M1 accepted as a documented baseline, M2 conditionally closed, M3 accepted with further hardening, M4 in development, and M5–M12 partial or experimental.
- The README documents a CAD 2D desktop application with geometry, snapping, layers, editing tools, undo/redo, partial ASCII DXF and a Qt viewport; Qt runtime qualification remains pending.
- The source README explicitly says CMake build/CTest results are not proven across platforms merely because presets and scripts exist.
- The README says M7–M12 remain partial, including a restricted experimental truss solver, no network collaboration, no extension sandbox, no isolated executor and no installable distribution.

**Recommended normalized classification**
- `type: software` or `case-study` (prefer `software` as primary type; use case-study template).
- Categories: `software-development`, `cad-bim`, `technical-visualization`, `developer-tools`.
- `lifecycle.status: in-progress`
- `lifecycle.maturity: documented` at project level, with capability-specific evidence levels in the case study.
- `visibility: public`
- Editorial tier: `flagship`.

**Recommended presentation**
- Treat it as a deep engineering case study, not a product landing page.
- Separate long-term vision from implemented code, written tests, executed tests and validated capabilities.
- Use the M1–M12 story only with snapshot date and source links. Keep counts and module states date-stamped.
- Clearly disclose that the software is not ready for professional production use.
- Preserve the independence statement: it is a personal project and is not affiliated with EGT Engenharia.

**Outstanding verification**
- Re-fetch the source repository's latest README, report and remaining-work register at implementation time; the current snapshot is dated 14/12/2026.
- Confirm the exact commit used for every public module status.
- Inspect whether a current build/CTest run has been executed since the documented snapshot.
- Obtain real screenshots/video from the application only after confirming the build and runtime state. Do not create UI mockups and label them as screenshots of the product.

## 4. Academic case study — NSA 2.0 + Portal CPS

**Current catalog record**
- ID: `tcc-etec`
- Legacy status: `Planned`
- Current portfolio tier: `flagship`
- Central proposal: https://github.com/Lab-Tecnico-Etec/lab-central/tree/main/projetos/tcc-etec
- NSA prototype: https://github.com/Lvc4br/NSA-teste
- Portal CPS implementation repository: https://github.com/Lab-Tecnico-Etec/Portal-CPS-Web

**Evidence from the central proposal**
- The README labels the subject as a team proposal with academic approval pending.
- The title is provisional and subject to supervisor/ETEC guidance.
- The proposed ecosystem separates an authenticated school-management product (NSA 2.0) from a public discovery/showcase portal (Portal CPS).
- The scope, methodology, criteria and team responsibilities are still subject to formal agreement.
- It explicitly excludes institutional integrations, real school data and other large features from the MVP commitment unless separately authorized.

**Evidence from NSA 2.0 repository**
- The README describes a React/Vite front-end demonstration.
- Current behavior includes demonstration screens, SPA navigation, shared layout and simulated profiles.
- Data is local mock data; the demo session uses browser session storage.
- It does not contain a real backend, PostgreSQL database, real authentication, server authorization or official institutional integration.
- The repository explicitly says the prototype is not the complete ecosystem and must not use real student data.

**Evidence from Portal CPS repository**
- A separate public repository now exists: `Lab-Tecnico-Etec/Portal-CPS-Web`.
- Its README describes an independent academic prototype preparing an MVP.
- The documented initial scope is a public home, showcase, project detail pages, reviewed editorial content and responsive/accessibility work.
- The README currently lists Next.js and JavaScript as the planned stack, with versioned content initially. It says a backend should only be introduced if the MVP justifies it.
- It explicitly states the project is not an official CPS product, partnership, integration or approval.

**Important documentation discrepancy**
The central TCC proposal README still says the Portal CPS implementation repository has not yet been created and describes a future blueprint-only state. The separate `Portal-CPS-Web` repository now exists. The portfolio's current case-study copy also describes a React/Vite frontend and FastAPI backend for Portal CPS, which conflicts with the Portal repository's current README (Next.js planned; backend not part of the initial MVP by default).

This must be corrected before the portfolio presents the architecture or implementation status as fact. Do not infer that a backend exists simply because the portfolio's catalog lists FastAPI among tools.

**Recommended normalized classification**
- Primary type: `case-study`.
- Categories: `academic`, `software-development`, `web-development`, `research`.
- `lifecycle.status: planned` for the formal TCC proposal; separately describe the two prototypes' own development states.
- `lifecycle.maturity: documented` for the proposal, with each prototype described separately.
- `visibility: public`, subject to institutional branding, privacy and content approvals.
- Editorial tier: `flagship`.

**Recommended presentation**
- One umbrella academic case study with two clearly separated product panels.
- NSA panel: label as React/Vite interface prototype with simulated data and session.
- Portal panel: label as independent academic prototype preparing an MVP; use its own README as source of truth.
- Add a visible academic status note: team proposal, formal approval and final scope pending.
- Clearly distinguish public mock content from any future real student/institutional data.
- Do not imply official CPS endorsement, access to institutional systems or real user validation.

**Outstanding verification**
- Reconcile the central TCC README and portfolio catalog with the actual Portal repository state.
- Confirm team roles and actual contributions before publishing individual responsibility claims.
- Confirm which repository is authoritative for the current academic proposal and its architecture.
- Inspect each repository's current branch, tests, preview and assets before publishing screenshots.
- Do not show student names, grades, attendance, contact details or other real student data.

## 5. Laser Interaction Study

**Current catalog record**
- ID: `laser-study`
- Legacy status: `Complete`
- Current portfolio tier: `study`
- Tool listed: Blender
- Gallery: four still renders.
- Video reference: `public/videos/laser-study.mp4`.

**What is supported**
- The images show a laser beam interacting with simple geometric forms, with close-up views of sparks/impact and the beam.
- The case study describes the work as a study of glow, sparks, light and composition.
- The catalog contains a video asset reference, but the audit has not played or visually reviewed the video.

**Recommended normalized classification**
- `type: study` (or `artwork` if the final editorial emphasis is on the rendered visual collection).
- Categories: `3d`, `lighting`, `animation`, `experiment`.
- `lifecycle.status: completed`
- `lifecycle.maturity: documented`
- `visibility: public`
- Editorial tier: `study`.

**Recommended presentation**
- Present as a short visual experiment with the strongest still render as cover.
- Use a compact gallery and the video only after playback/encoding/accessibility checks.
- Avoid calling it a reusable laser simulation, technical-art system or real-time interaction tool; no such implementation is documented.

**Outstanding verification**
- Play the actual MP4 and confirm duration, encoding, dimensions, audio and mobile playback.
- Confirm the source Blender scene exists before making claims about node setup or simulation.
- Review whether the video is a final authored render and whether a poster image should be generated from a real frame.

## 6. Cross-project migration decisions

1. Keep editorial tier separate from lifecycle and maturity.
2. Use a public case-study page only where evidence supports the content.
3. A project may be completed while remaining only documented; production maturity requires independent operational evidence.
4. Keep team attribution and individual contribution separate.
5. Keep prototype repositories and the umbrella academic proposal distinct.
6. Date-stamp external repository snapshots and module states.
7. Media must be inspected before publication; a path or file reference alone does not prove the asset renders correctly.
8. The content model should support a project umbrella with multiple related deliverables/repositories.
9. Unknown facts stay unknown; do not fill fields with guessed technologies, roles, results or metrics.

## 7. Readiness table

| Project | Content model readiness | Main blocker |
|---|---|---|
| Planetary Scene | Ready for pilot migration after media review | Source scene/technical metadata not documented |
| Engineering Platform | Ready for case-study structure, not final status copy | Fresh evidence/build validation and date-stamped module states |
| NSA 2.0 + Portal CPS | Needs content correction before migration | Conflicting Portal stack/status descriptions and academic approval pending |
| Laser Interaction Study | Ready for pilot structure after video review | MP4 playback and source-scene verification |

**Audit status:** evidence review completed from the cited repository documents and catalog modules; media playback, visual QA, local builds, user validation and institutional approval have not been performed.

**Next action:** correct the TCC and Portal CPS source-of-truth discrepancy, then migrate Planetary Scene and the Engineering Platform case-study skeleton as the first two normalized records.
