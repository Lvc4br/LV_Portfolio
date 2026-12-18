# LV Digital Works — M1 Editorial Design System

**Status:** direção aprovada; implementação e validação visual em andamento · **Revisão:** 2026-12-18  
**Scope:** editorial grid, typography, media, graphic language, motion and responsive behavior. This document does not modify application code or replace the existing CSS.

## 1. Design principles

The portfolio combines three approved dimensions:

- **Digital Atelier — identity:** art direction, visual refinement, composition and authorial character.
- **Technology Lab — experimentation:** technical diagrams, interactive demonstrations, generative studies, 3D and implementation detail.
- **Digital Exhibition — presentation:** curation, sequence, context, captions, metadata and narrative.

Atelier leads the visual language. Lab contributes technical expression where relevant. Exhibition makes the work understandable and navigable.

Non-negotiable principles: authentic work before decoration; editorial hierarchy before repetitive cards; evidence before claims; negative space as composition; one identity with project-specific templates; accessible optional interactions; honest project maturity; usable experience without WebGL or motion.

## 2. Color and surfaces

The approved base remains **graphite + lunar white**. Accent colors remain undecided.

Use tonal variation instead of introducing an accent prematurely: deep graphite canvas, charcoal raised surfaces, lighter graphite grouping surfaces, lunar-white primary text, cool-gray supporting text, restrained metadata gray and subtle neutral borders. Functional success/error colors may be used for feedback, not as decorative brand accents.

Do not lock hex values here. M3 must test actual contrast ratios and decide whether the existing light theme remains. The current CSS tokens are a starting point, not proof of a final identity.

## 3. Editorial grid

Use a 12-column desktop grid as the compositional framework, not as a visible overlay.

| Viewport | Columns | Outer gutter | Column gap |
|---|---:|---:|---:|
| Wide desktop ≥1440px | 12 | 64px | 24px |
| Desktop 1200–1439px | 12 | 48px | 20px |
| Tablet 768–1199px | 8 | 32px | 20px |
| Mobile 390–767px | 4 | 22px | 14px |
| Small mobile <390px | 4 | 16px | 12px |

Initial maximum content width: 1440px. These are prototype targets, not measured implementation facts; validate against real content and browser widths. Avoid overflow at 320px.

Desktop compositions may use 5/7, 4/8, 6/6, 3/9 and full-width spans. Tablet should stack when text measures become too narrow. Mobile defaults to a single reading flow. Align titles, metadata, captions and media deliberately; controlled offsets are acceptable when they improve hierarchy.

### Vertical rhythm

Use a 4px base scale: 4, 8, 12, 16, 24, 32, 48, 64, 80, 96 and 128px. Treat these as spacing tokens, not arbitrary values. Use 16px for common component spacing, 24–32px for related content, 48–64px for section rhythm and 80–128px for major editorial transitions. Adjust responsively rather than shrinking everything uniformly.

## 4. Typography

### Approved typographic system

The typographic pairing is an existing project decision and must be preserved as the baseline; it is not an open research item for M3:

- **Manrope:** display, headings, navigation, interface and body copy.
- **IBM Plex Mono:** project codes, dates, categories, technical metadata and short annotations.

M3 may refine scale, weight, tracking, line-height and responsive behavior, but must not replace either family or introduce a third family without a concrete issue demonstrated in the prototype and explicit approval. Do not use monospace for long paragraphs.

| Role | Desktop target | Mobile target |
|---|---:|---:|
| Display / hero | 64–88px | 42–56px |
| H1 / page title | 48–64px | 36–44px |
| H2 / section | 32–40px | 28–34px |
| H3 / project | 22–30px | 21–26px |
| Lead | 18–21px | 17–19px |
| Body | 16–18px | 16–17px |
| Caption | 13–14px | 13–14px |
| Metadata | 11–12px | 11–12px |

Use fluid sizing only after visual validation. Keep body copy readable with controlled line length and generous line-height. Reserve uppercase for short labels. Titles lead; metadata supports. Ensure Portuguese diacritics and English titles work equally well.

## 5. Image and media direction

Use actual project media wherever available. A generic reference image must never be presented as if it were the user's finished work.

Media roles:
1. **Hero/cover:** strongest authentic visual that explains the work.
2. **Editorial still:** composed image for Home and project narrative.
3. **Process evidence:** sketches, viewport captures, intermediate states and diagrams.
4. **Technical evidence:** wireframes, topology, node graphs, code, architecture and measured results.
5. **Interactive media:** viewer or live demo, loaded only when the visitor chooses to explore.

| Media role | Preferred ratio | Rule |
|---|---|---|
| Hero artwork | 16:9 or 3:2 | Full bleed only when justified |
| Project cover | 4:3 or 3:2 | Consistent within a collection |
| Portrait artwork | 3:4 or native | Do not force landscape crop |
| Software capture | Native or 16:10 | Preserve interface legibility |
| Technical diagram | Native / contain | Never crop labels |
| Detail gallery | Curated mixed | Rhythm follows the work |

Use cover cropping only when intentional and safe. For screenshots, diagrams and evidence, prefer contain/native proportions. Add captions when context is needed, meaningful alt text for informative media and empty alt text for decorative elements.

A project page should alternate explanation and evidence, not become a wall of images. A possible rhythm is introduction → key image → context → process → detail → result/limitations; adapt it to the work.

## 6. Monogram and graphic language

Develop a geometric, modular LV monogram on a simple grid. It must remain recognizable as a favicon, compact header mark and monochrome stamp. Create symbol, horizontal wordmark and stacked signature. Avoid intricate ligatures, excessive crossings or a mark that only works as a large 3D object.

Build a restrained graphic vocabulary:
- construction grids and coordinate marks;
- thin technical rules and registration marks;
- geometric volumes and section outlines;
- topology/wireframe patterns;
- concise project identifiers.

Use motifs only when they clarify structure, signal technical content or create a meaningful transition. Do not apply every motif to every page.

Editorial identifier example: `LV / WORKS — DIGITAL ART — 2026`. This is a category/context label, not a ranking. Use verified year, category and status; never invent serial numbers, team roles or production claims.

## 7. Page composition

### Home
One dominant hero statement; one editorial featured case study for the TCC — Portal CPS Web + NSA (planejado), with honest academic/prototype framing; do not present the NSA as implemented; a small curated set of selected works; collections and capabilities as separate sections; About/Contact as a clear closing transition. Avoid a uniform card grid from top to bottom.

### Work / Explore
Exhibition-first catalog, clear filters and category labels, varied but aligned image proportions, useful empty states and keyboard-operable filters. Do not make all thumbnails visually identical.

### Project detail
Shared shell: identifier, title, concise introduction, media, flexible content, status/maturity, links and related work. Templates vary:
- 3D artwork: concept, art direction, modeling/material/light, gallery and evidenced breakdown.
- Software: context, architecture, features, implementation, tests, limitations and repository/demo.
- Technical Art: problem/pipeline, implementation, visual demonstration, performance and constraints.
- Academic case study: context, scope, role/team, proposal, prototypes, architecture and validation state.
- Experiment: hypothesis, method, observation and learning.

### About and Contact
About tells a coherent professional story and explains the creative/technical process without becoming a generic résumé. Contact makes professional next steps obvious and keeps links/curriculum easy to find.

## 8. Motion and interaction

Motion guides attention; it does not exist to prove the site can animate. Allowed patterns: short opacity/position reveals, restrained image transitions, subtle geometric construction, deliberate transitions that do not delay navigation, GSAP sequences with a clear purpose and Three.js only for meaningful spatial interaction.

Constraints: respect `prefers-reduced-motion`; no scroll hijacking; no essential content hidden until animation completes; no perpetual hero motion; no custom cursor as default; lazy-load Three.js/heavy media and provide a static fallback; preserve natural touch scrolling and make controls discoverable.

## 9. Accessibility and performance

Validate keyboard-only navigation, visible focus, semantic heading hierarchy, WCAG AA contrast, 200% zoom/reflow, reduced motion, touch target sizing, image alternatives, no horizontal scrolling at 320px, usability without WebGL, stable image dimensions and deferred heavy media. Test with real project titles, Portuguese copy, long labels and authentic images—not only generic placeholders.

## 10. M3 design deliverables and acceptance criteria

Deliver:
1. Token sheet with actual color values and contrast checks.
2. Typography specimen in Portuguese and English.
3. Desktop/tablet/mobile grid diagrams.
4. Monogram study with small-size tests.
5. Graphic motif sheet showing restrained usage.
6. High-fidelity Home and Work/Explore prototypes.
7. Project detail prototypes for 3D, software and academic case study.
8. About and Contact prototypes.
9. Reduced-motion and mobile interaction review.

Acceptance: recognizable LV Digital Works identity without generic futurism; Atelier leads; Lab and Exhibition support; graphite/lunar white remain base; editorial composition replaces repetitive cards; authentic evidence is distinguishable from reference imagery; project types share a system without identical layouts; responsive and accessible; current React/CSS/GSAP/Three.js stack is sufficient without unnecessary dependencies.

## 11. Studio-grade quality rubric

The target is the finish of a strong independent creative/technology studio. A page is not accepted because it is attractive in one screenshot or because its components render. It must work as a complete, coherent, responsive and credible experience.

### Review dimensions

Score each dimension from 0 to 3:

- **0 — Fails:** broken, misleading, inaccessible or visibly unfinished.
- **1 — Needs work:** inconsistent, weakly resolved or dependent on temporary fixes.
- **2 — Meets standard:** coherent, deliberate and professionally usable.
- **3 — Studio-grade:** distinctive, exceptionally well resolved and consistent in detail.

| Dimension | What the reviewer must inspect |
|---|---|
| Art direction | Clear visual concept, hierarchy, restraint, distinctive LV character and appropriate use of Atelier / Lab / Exhibition |
| Composition | Grid, alignment, spacing, balance, image scale, rhythm, negative space and responsive reflow |
| Typography | Manrope / IBM Plex Mono roles, hierarchy, line length, wrapping, weights, tracking, legibility and Portuguese/English content |
| Media craft | Authenticity, image quality, crop, focal point, sequence, color treatment, captions, alt text and loading behavior |
| Interaction | Discoverability, feedback, states, keyboard operation, touch behavior, reduced motion and no obstructive animation |
| Content design | Specificity, concise writing, evidence, honest status, clear authorship and type-appropriate narrative |
| Engineering finish | Responsive stability, loading/error/empty states, accessibility, performance, maintainability and no console errors |

### Acceptance thresholds

- Every dimension must score at least **2** for a page to be accepted.
- A flagship page or featured case study must score **3** in art direction, composition, media craft and content design; any remaining dimension must score at least 2.
- A score of 0 in any dimension blocks release.
- A page cannot compensate for weak accessibility, misleading content or broken behavior with a high visual score.
- Record the viewport, browser, content revision, reviewer notes and unresolved defects for each review.

### Required review passes

1. **Art-direction pass:** inspect the page at presentation scale; check hierarchy, rhythm, balance, image selection and distinctiveness.
2. **Detail pass:** inspect typography, baselines, spacing, borders, crops, icon alignment, hover/focus states and long/short content.
3. **Responsive pass:** review at 1440px, 1024px, 768px, 390px and 320px; verify intentional reflow, not merely shrinking.
4. **Interaction pass:** test keyboard, touch, reduced motion, loading, empty, error and fallback states.
5. **Content/evidence pass:** verify every statement, image, credit, status and link against its source.
6. **Regression pass:** compare with the approved design direction and check that fixes do not degrade other pages.

### Visual craft rules

- Prefer a few strong, authentic images over many weak or repetitive assets.
- Every featured image needs a deliberate crop, focal point and role in the narrative.
- Align content to a consistent grid; intentional asymmetry must still feel controlled.
- Use whitespace as a compositional tool, not as a substitute for missing content.
- Avoid generic card patterns, decorative labels without meaning, inconsistent radii and arbitrary shadows.
- Keep motion subordinate to content and ensure the static experience is complete.
- Do not ship placeholder copy, reference imagery presented as authored work, or unfinished visual states.

**Release rule:** M3 design approval requires the high-fidelity prototype to pass this rubric with real project content. Implementation must then be reviewed against the approved prototype; visual parity is an acceptance criterion, not an optional polish phase.

## 12. Decisions intentionally left open

- Exact hex values and whether a light theme remains.
- Typography family is approved: Manrope + IBM Plex Mono. Only sizing, weight and responsive refinements remain open.
- Hero height and Home section proportions.
- Final monogram geometry and lockups.
- Whether LV Spatial Signature belongs in Home, About or only an experimental collection.
- Image framing/border behavior.
- Whether an accent color is needed at all.

**Next step:** create visual studies and high-fidelity prototypes using real portfolio content. Do not implement a broad CSS redesign until those studies are reviewed.
