# LV Digital Works — M2 Project Content Contract

**Status:** proposed content contract and migration plan  
**Audit date:** 2026-12-15  
**Source inspected:** `src/data/projects.js` on `main`  
**Scope:** content architecture, project taxonomy, lifecycle semantics, media evidence and migration rules. No application data or runtime code is changed by this document.

## 1. Why M2 is necessary

The existing catalog contains 27 project records and already carries useful narrative and media information. It is not empty or disposable. However, it mixes editorial metadata, route/category conventions, media references and long-form content in one module. Some records also rely on separate breakdown/content files.

A new design cannot safely assume that every project has the same evidence, media or maturity. The content model must expose what exists, identify what is missing and make unsupported claims difficult to publish.

**M2 goal:** create a backward-compatible, evidence-aware content contract that can support the approved LV Digital Works information architecture and project-specific presentation templates.

## 2. Current catalog baseline

### Existing fields observed

The catalog currently uses these top-level fields across records:

- Identity and classification: `id`, `number`, `title`, `category`, `area`, `disciplines`, `specialties`, `portfolioTier`.
- Progress and content: `status`, `tools`, `description`, `caseStudy`.
- Media: `image`, `imageAlt`, `gallery`, `video`, `modelUrl`.
- Presentation/links: `visual`, `visualLabel`, `galleryLabel`, `galleryNotice`, `sourceNotice`, `prototypeFile`, `repositoryUrl`, `repositoryLabel`, `codeSample`, `demoUrl`, `demoLabel`.

Not every record contains every field. The current data model also relies on statically imported assets and may be supplemented by separate project modules.

### Project inventory at the audited source

The following is a literal inventory of IDs, titles, existing status and media/case-study signals. It is not a fresh review of each repository's implementation and does not independently verify whether a project is complete.

| ID | Project | Existing status | Current evidence signal |
|---|---|---|---|
| `atem-mini-pro` | ATEM Mini Pro | Complete | Main image, gallery, case study |
| `handheld-console` | Playdate Console | Complete | Main image, video, GLB URL |
| `colosseum` | Colosseum | In progress | Main image, reference gallery, case study |
| `jewelry` | Constelação Floral | In progress | Main image, concept gallery, case study |
| `coca-cola-bottle` | Coca-Cola Bottle | Complete | Main image, gallery, case study |
| `planetary-scene` | Planetary Scene | Complete | Main image, gallery, case study |
| `laser-study` | Laser Interaction Study | Complete | Main image, video |
| `ice-cream-panda` | Ice Cream Panda | Complete | Main image, gallery, case study |
| `pizzeria-site` | Pizzeria Website | In progress | Case study; no top-level image/gallery in this record |
| `java-fundamentals-etec` | Java Fundamentals (ETEC) | Archive | Main image |
| `tcc-etec` | Ecossistema Digital NSA 2.0 + Portal CPS | Planned | Case study; no top-level image/gallery in this record |
| `nexo-analytics` | Nexo Analytics | In progress | Description; no top-level image/gallery in this record |
| `java-lab` | Java Lab | In progress | Description; no top-level image/gallery in this record |
| `sfi` | SFI — Sistema Financeiro Inteligente | In progress | Description; no top-level image/gallery in this record |
| `universal-cicd` | Universal CI/CD | In progress | Description; no top-level image/gallery in this record |
| `nsa-2` | NSA 2.0 — Protótipo Acadêmico | In progress | Case study; no top-level image/gallery in this record |
| `portal-cps-web` | Portal CPS Web | In progress | Case study; no top-level image/gallery in this record |
| `engineering-platform` | Engineering Platform | In progress | Case study; no top-level image/gallery in this record |
| `collaboration-platform` | Collaboration Platform | In progress | Case study; no top-level image/gallery in this record |
| `ged-engineering-documents` | GED — Gerenciador de Engenharia e Documentos | Planned | Description; no top-level image/gallery in this record |
| `diagnostics` | Diagnostics | Planned | Description; no top-level image/gallery in this record |
| `estufa-inteligente` | Estufa Inteligente | Complete | Case study; no top-level image/gallery in this record |
| `mouse-target` | MouseTarget — Experimentos de interação | Complete | Case study; no top-level image/gallery in this record |
| `galeria-fotos` | Galeria de Fotos | Complete | Case study; no top-level image/gallery in this record |
| `game-tabuada` | Game da Tabuada | Complete | Case study; no top-level image/gallery in this record |
| `aprendizado-escolar-2025` | Aprendizado Escolar — 2025 | Complete | Case study; no top-level image/gallery in this record |
| `csharp-learning` | MicroSoftLearn — Estudos de C# | In progress | Case study; no top-level image/gallery in this record |

**Important:** the phrase "no top-level image/gallery" only describes the inspected record in `projects.js`. It does not prove that no media exists elsewhere in the repository or in a separate project module.

### Observations

1. `portfolioTier` already distinguishes values such as `study`, `flagship` and `tool`; it is editorial curation, not maturity.
2. `status` currently describes progress with values `Complete`, `In progress`, `Planned` and `Archive`.
3. `category` and `area` are legacy presentation/routing concepts and should not be overloaded as the future taxonomy.
4. `gallery` items already carry useful `alt` and `kind` values in some records. This distinction should be preserved and expanded.
5. Some project records have detailed `caseStudy` sections; others do not. This is valid and should not be filled with generic prose just to satisfy a schema.
6. The current `number` field must not automatically become a quality ranking or a permanent public serial number.

## 3. Target content model

Use a common project envelope with optional, type-specific content. The following is a conceptual contract, not code to paste blindly into the current catalog.

```js
{
  id: "stable-existing-id",
  slug: "stable-public-slug",
  title: "Project title",
  type: "artwork | software | technical-art | study | case-study",
  categories: ["3d", "product-visualization"],

  lifecycle: {
    status: "planned | in-progress | completed | archived",
    maturity: "exploratory | documented | prototype | validated | production",
    visibility: "public | unlisted | private"
  },

  editorial: {
    featured: false,
    tier: "flagship | study | tool",
    collection: "collection-id",
    year: null,
    summary: "Short verified summary",
    cover: { mode: "media", mediaId: "main-cover" }
      // or { mode: "typographic" } for an intentional no-image cover
  },

  content: {
    overview: null,
    sections: []
  },

  media: {
    gallery: [],
    video: [],
    model3d: [],
    interactiveDemo: null
  },

  technical: {
    role: null,
    tools: [],
    technologies: [],
    architecture: null,
    modules: [],
    tests: [],
    evidence: [],
    limitations: []
  },

  links: {
    live: null,
    repository: null,
    documentation: null,
    downloads: []
  },

  seo: {
    title: null,
    description: null
  }
}
```

### Required vs optional

Required for a public catalog entry: stable ID, title, type, at least one category, lifecycle status, visibility and a short factual summary.

Required for a featured entry: all catalog requirements plus `editorial.featured: true`, an explicit cover treatment (`{ mode: "media", mediaId }` referencing the unique gallery item whose role is `cover`, or `{ mode: "typographic" }`), a verified editorial summary and a clear destination.

Media items require a stable, project-local `id`. A project may have at most one gallery item with role `cover`. The explicit editorial cover reference must resolve to that item; typographic covers do not reference media. This prevents the featured image from being selected implicitly by array order.

Optional: year, role, team, gallery, video, 3D model, architecture, tests, downloads and long-form sections. Do not invent missing values or show empty UI sections.

## 4. Lifecycle semantics

Progress and maturity must be separate.

### Progress status

| Value | Meaning |
|---|---|
| `planned` | Proposed or scheduled; implementation may not have started |
| `in-progress` | Work is actively being developed |
| `completed` | The declared scope of this particular study/project has been completed |
| `archived` | No longer actively maintained or presented as current |

### Maturity

| Value | Meaning |
|---|---|
| `unassessed` | Maturity has not yet been evaluated against explicit evidence; do not infer it from progress status |
| `exploratory` | Early investigation, experiment or concept |
| `documented` | Scope and process are documented; validation may be limited |
| `prototype` | An executable or demonstrable prototype exists |
| `validated` | Defined tests or user/technical validation have evidence |
| `production` | Operational production use is evidenced and maintained |

Maturity is not inferred from the progress status. A completed academic study may be `completed + documented`; an actively developed application may be `in-progress + prototype`. Production must never be inferred from a successful build or attractive UI.

### Legacy mapping proposal

| Existing value | Proposed status |
|---|---|
| `Complete` | `completed` |
| `In progress` | `in-progress` |
| `Planned` | `planned` |
| `Archive` | `archived` |

This is a mechanical status translation only. It does not assign maturity. Maturity must be assessed per project using actual evidence before migration.

## 5. Taxonomy and collections

### Project types

- `artwork`: authored visual work, 3D scenes, product visualization and digital artwork.
- `software`: applications, platforms, tools and software engineering projects.
- `technical-art`: workflows, shaders, tools, procedural systems and bridges between art and engineering.
- `study`: focused learning, technical or visual exploration.
- `case-study`: multidisciplinary or academic work whose story and process are central.

A project may have a primary type and multiple categories. Do not create a separate type for every technology.

### Initial category vocabulary

Use normalized slugs, with labels managed centrally. Candidate categories include:

- Creative: `3d`, `digital-art`, `product-visualization`, `environment`, `materials-lighting`, `animation`, `concept-design`.
- Technical: `software-development`, `web-development`, `backend`, `frontend`, `developer-tools`, `automation`, `technical-visualization`, `cad-bim`, `technical-art`.
- Context: `academic`, `research`, `experiment`, `learning`.

The list is a vocabulary proposal. Apply only categories supported by the actual project.

### Collections

Collections are editorial groupings, not project types. Candidate collections:

- Selected Works
- 3D & Digital Art
- Software & Systems
- Technical Art & Engineering
- Experiments & Lab
- Academic & Research

A project may appear in more than one collection. Home curation remains explicit/manual rather than automatically showing every item marked completed.

## 6. Media evidence contract

Every media item should declare its role and provenance. The vocabulary also preserves the legacy distinctions `interface` (interface/design capture) and `material` (material study); do not silently coerce these into `screenshot` or `render` during migration.

Conceptual media item:

```js
{
  id: "stable-media-id", // unique within this project
  src: importedAssetOrPublicUrl,
  kind: "render | screenshot | reference | concept | diagram | wireframe | video | model | interface | material",
  role: "cover | gallery | process | technical-evidence",
  alt: "What this image actually depicts",
  caption: null,
  source: "author-created | external-reference | prototype-capture",
  aspectRatio: null
}
```

Rules:
- A reference plate must be labeled as a reference, not a project render.
- A concept board must not be presented as a final product.
- A screenshot must depict the real interface/version it claims to show.
- A model viewer must point to an existing, tested asset.
- Never use stock/reference images as if they were authored project output.
- Preserve original image imports and existing alt text during migration.
- Missing cover: use a designed typographic cover or omit the visual; do not generate a fake screenshot/render.
- Captions should add context, not repeat the alt text.
- Verify image rights and attribution when using third-party reference material.

## 7. Type-specific content sections

Use flexible sections with explicit types, rather than fixed mandatory fields.

| Project type | Useful sections (only when evidenced) |
|---|---|
| Artwork / 3D | Concept, art direction, modeling, materials, lighting, gallery, technical breakdown |
| Software | Context, problem, architecture, features, implementation, tests, limitations, demo |
| Technical Art | Pipeline, technical challenge, implementation, visual proof, performance, constraints |
| Academic case study | Context, scope, team/role, proposal, prototype, architecture, validation, next steps |
| Study / experiment | Hypothesis, method, observation, result, learning, next experiment |

Do not force Problem → Solution → Result on artwork. Do not fabricate team composition, personal role, measured performance, user validation, or project outcomes.

## 7.1 Evidence-based shapes for the remaining content fields

This subsection narrows the conceptual model using the actual legacy records in `src/data/projects.js` on `main` (source blob inspected: `9f59f4deaaba7fc48e967861e41f1d9a8cba2c99`). These are contract decisions for the next schema iteration; they are not yet runtime validation or migrated data.

### Narrative sections

The legacy `caseStudy` is consistently an array of objects with `title` and `description`. Keep that simple editorial structure in v1 rather than inventing a block editor or mandatory section taxonomy.

Normalized shape:

```js
content: {
  overview: "Optional short overview; maps from the legacy description when intentionally retained.",
  sections: [
    {
      title: "Project objective",
      body: "The verified section copy, mapped from legacy caseStudy[].description."
    }
  ]
}
```

Rules:
- `sections` is optional and may be empty when no long-form case study exists.
- Each section requires a non-empty `title` and `body` when present.
- Do not require fixed headings such as Problem, Solution or Result.
- Do not add a `kind` discriminator until a real non-prose section (for example, a measured chart or embedded media block) is part of an approved pilot.
- Preserve the source language and copy during structural migration; editorial rewriting is a separate review.

### Technical information

The legacy catalog consistently has a `tools` string array. Only two records currently include a `codeSample` object, with `title`, `language`, `note` and `code`.

Normalized v1 scope:

```js
technical: {
  tools: ["Blender"],
  codeSamples: [
    {
      title: "A1.java / arithmetic mean",
      language: "Java",
      note: "Displayed for inspection; not executed in the browser.",
      code: "..."
    }
  ]
}
```

Rules:
- `tools` is optional and contains non-empty display strings; it is not proof of proficiency or authorship by itself.
- `codeSamples` is optional; each entry requires `title`, `language` and `code`; `note` is optional.
- Code samples are display-only unless a separately reviewed execution sandbox is implemented. Never execute arbitrary portfolio content as part of rendering.
- Do not infer `role`, architecture, modules, tests, performance, or technologies from tool names or repository descriptions. Those fields remain deferred until a pilot has concrete evidence and a defined shape.

### External and local links

The legacy records contain `repositoryUrl` + `repositoryLabel` (18 records), `demoUrl` + `demoLabel` (2), and one local `prototypeFile`. A couple of records also carry `sourceNotice`; these notices are editorial caveats, not links.

Normalized v1 shape:

```js
links: [
  { kind: "repository", href: "https://github.com/owner/repo", label: "View source repository" },
  { kind: "demo", href: "https://example.com/", label: "Open live demonstration" },
  { kind: "prototype", href: "/prototypes/pizzeria-wireframes.html", label: "Open clickable prototype" }
]
```

Rules:
- `kind` v1 is limited to `repository`, `demo` and `prototype`, because these are the link types actually observed.
- `href` may be an absolute HTTPS URL or a root-relative public asset path; it must not be interpreted as trusted HTML.
- `label` is required and remains authored editorial copy.
- Omit a link if the destination is not verified. A notice explaining why a source is withheld belongs in editorial content, not in a fake/empty link.
- Documentation and downloads are deferred until actual examples require them.

### Video and 3D model media

The inspected catalog has two legacy `video` objects, each with `src` and `title`, and one `modelUrl` string. The target model may use arrays to support future multiple assets, but each entry must keep the media type explicit.

```js
media: {
  video: [
    { id: "360-turntable", src: "videos/playdate-360.mp4", title: "Playdate 360-degree render" }
  ],
  model3d: [
    { id: "handheld-model", src: "models/inbox/gameboy.glb", format: "glb", title: "Handheld console model" }
  ]
}
```

Rules:
- Video entries require stable `id`, `src` and `title`; no automatic autoplay is implied.
- 3D model entries require stable `id`, `src` and a supported declared `format`; viewer enablement is a separate runtime/QA decision.
- Do not migrate a legacy model or video to a public playable/viewable state until the file exists, loads successfully and its intended use is confirmed.
- Provenance and rights still need review; the fact that a path exists in source code does not by itself prove authorship.
- Do not duplicate video/model assets in the image gallery merely to make every media type fit one array.

### SEO metadata

No per-project `seo` fields were observed in the legacy catalog. Keep the proposed `seo.title` and `seo.description` optional and deferred. Define length limits, fallback rules, canonical URL handling and route-specific generation together in M4, not as arbitrary M2 constraints.

### Migration mapping

| Legacy field | Normalized destination | Notes |
|---|---|---|
| `description` | `editorial.summary` and/or `content.overview` | Choose one canonical source per record; do not duplicate blindly |
| `caseStudy[].title` | `content.sections[].title` | Preserve order |
| `caseStudy[].description` | `content.sections[].body` | Preserve source copy |
| `tools` | `technical.tools` | Copy only; no inference |
| `codeSample` | `technical.codeSamples` | Preserve display-only warning |
| `repositoryUrl` + label | `links[]` kind `repository` | Verify destination before publication |
| `demoUrl` + label | `links[]` kind `demo` | Verify deployed target |
| `prototypeFile` | `links[]` kind `prototype` | Confirm file exists and public path works |
| `video` | `media.video[]` | Verify asset and playback |
| `modelUrl` | `media.model3d[]` | Verify GLB and viewer compatibility |
| `sourceNotice`, `galleryNotice`, `galleryLabel` | Editorial notices/captions | Preserve meaning; not link objects |
| `visual`, `visualLabel` | Legacy presentation only | Do not migrate CSS class names into content semantics |

## 8. Specific content risks to review

These are review flags from the catalog structure, not assertions that the content is incorrect:

- **TCC / NSA 2.0 + Portal CPS:** keep as an academic proposal/prototype with formal scope and validation clearly identified. Do not imply official CPS integration, institutional authentication or real institutional data unless later evidenced.
- **NSA 2.0 and Portal CPS:** retain their relationship to the TCC but distinguish the separate prototypes/repositories and their actual capabilities.
- **Engineering Platform:** distinguish current implemented capabilities from roadmap, experiments and inspiration. Do not present as production-ready engineering software.
- **SFI:** distinguish prototype screens/features from validated financial functionality or production readiness.
- **FieldCraft references, if added:** describe as conceptual inspiration/research, not shared source code or a predecessor implementation unless repository history proves it.
- **Colosseum:** current gallery explicitly describes reference plates and says they are not current model renders. Preserve that warning.
- **Playdate Console:** the current model/video paths must be checked for actual existence and successful loading before enabling public interactive media.
- **Pizzeria Website:** inspect external/local prototype files before choosing a cover; do not assume the project is a finished deployed product.
- **Tools and academic exercises:** retain in the full catalog when useful, but curate Home independently.

## 9. Migration plan

Migrate incrementally; do not rewrite all 27 records in one commit.

### M2.1 — Contract and schema validation
- Version the content contract and schema.
- Validate stable IDs, status, maturity, type, categories and gallery media provenance/role.
- Preserve legacy fields while the new presentation reads normalized fields.
- The schema validates the project envelope and `media.gallery` (`id`, `src`, `alt`, `kind`, `role`, `source`), including the legacy kinds `interface` and `material`.
- The schema also validates optional `editorial.featured` and explicit cover treatments: a unique media reference or an intentional typographic cover. It rejects duplicate media IDs, multiple cover-role items and unresolved cover references.
- `content.sections`, `technical`, `links`, `video`, `model3d` and SEO remain documented target areas, not yet validated. Add validation only when their exact shapes and source data are agreed.
- Warn on missing optional fields; fail only on genuinely invalid required fields.

### M2.2 — Content audit
For each project, verify:
- repository/source of truth;
- title and stable URL;
- declared scope and actual completion criteria;
- current progress and maturity evidence;
- individual role/team attribution;
- tools and technologies actually used;
- authentic cover and media;
- public demo/repository/documentation links;
- limitations and next steps.

### M2.3 — Pilot migration
Migrate a small representative sample only after evidence audit and author confirmation:
- Planetary Scene (3D/artwork),
- Engineering Platform (software/engineering),
- TCC NSA 2.0 + Portal CPS (academic case study),
- one experiment/technical-art entry.

Keep legacy rendering available until each migrated record is visually and factually verified.

### M2.4 — Catalog migration
Migrate remaining projects in small groups, preserving all existing copy, imported media, alt text, IDs and route compatibility. Add a migration report that lists unresolved fields rather than guessing them.

### M2.5 — Editorial curation
Set Home featured projects and collection membership manually, with rationale and evidence. The catalog remains broader than Home.

## 10. Acceptance criteria

M2 is complete only when:

1. A versioned content contract and schema validation exist.
2. All public project records have stable identity, type, categories, visibility and truthful progress status.
3. Maturity is assigned only when evidence supports it; unknown maturity remains explicit.
4. Every displayed cover/gallery item has known role, alt text and provenance.
5. Project-specific templates can omit unavailable sections cleanly.
6. Home curation is independent of status sorting.
7. Existing IDs, routes, content, media and meaningful metadata are preserved.
8. Legacy records can render during staged migration.
9. Tests cover valid/invalid records and missing optional content.
10. No project is described as production-ready solely because it builds or has a polished presentation.

**M2 status (15/12/2026):** content contract documented in PR #197; first envelope/gallery schema implementation in PR #198 passed CI on HEAD `b9a8945` (run `49582275085`, including dependency audit, lint, tests, production build and subpath build); four-pilot documentary evidence audit is documented in PR #201, with the Portal CPS branch/main discrepancy refined in its latest update. Confirmation of authorship/media, source-document corrections, expanded schema coverage and pilot migration remain pending. No pilot record has been migrated.

**Next step:** resolve the outstanding source-of-truth questions for the four pilots, then define the final normalized shape for editorial covers, content sections, technical evidence and links before migrating any record.


## 11. Studio-level editorial release gate

A project is not ready for public presentation merely because its record passes schema validation. Before publication, the project must pass three independent reviews:

### Factual and authorship review
- Confirm the source repository/files and the author's actual contribution.
- Separate individual work from team output and identify collaborators where applicable.
- Verify every technical claim against code, a reproducible demonstration, a source file or a trustworthy project document.
- Label planned, experimental, unvalidated and externally sourced elements explicitly.
- Remove claims that cannot be supported; do not replace missing evidence with generic marketing copy.

### Visual and media review
- Use authentic project media or clearly labeled concept/reference material.
- Select a cover that represents the actual project and remains legible in its intended crop.
- Review image sharpness, compression, color consistency, crop, focal point and sequence at desktop and mobile sizes.
- Ensure galleries tell a coherent visual story instead of repeating near-identical frames.
- Keep captions informative, alt text descriptive, and attribution/licensing visible where required.
- Never publish placeholder artwork, generated mock interfaces or decorative diagrams as proof of implementation.

### Editorial and experience review
- Give each project a distinct narrative appropriate to its type; do not force one template onto every discipline.
- Use concise, specific language and remove duplicated or inflated statements.
- Show scope, role, tools, evidence, limitations and current status consistently.
- Hide sections that have no verified content instead of rendering empty placeholders.
- Check reading order, headings, links, keyboard access and reduced-motion behavior in the final presentation.

**Release rule:** schema-valid means structurally valid, not editorially approved. A project may enter the public catalog only after factual, visual/media and editorial reviews are recorded. Featured projects require the same checks plus a deliberate cover treatment and a complete, verified case narrative.

## 12. Implementation status and scope boundary (15/12/2026)

The current code in `src/data/projectContentSchema.js` is a first validation layer, not a complete implementation of every conceptual field shown in Section 3. It validates the common envelope, lifecycle, editorial summary/tier/featured flag/cover treatment, uniqueness of collection IDs/slugs, and gallery media identity/provenance/role including cover references. It does not yet validate every optional nested structure in the target contract. This boundary is intentional: optional structures must be shaped against actual project evidence instead of inventing a rigid schema that forces empty or misleading content.
