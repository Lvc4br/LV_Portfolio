import { describe, expect, it } from "vitest";
import {
  projectMaturities,
  validateProjectCollection,
  validateProjectRecord,
} from "./projectContentSchema.js";

const validProject = {
  id: "planetary-scene",
  slug: "planetary-scene",
  title: "Planetary Scene",
  type: "artwork",
  categories: ["3d", "environment"],
  lifecycle: {
    status: "completed",
    maturity: "documented",
    visibility: "public",
  },
  editorial: {
    tier: "study",
    summary: "A completed 3D visual study documented through final renders.",
    featured: true,
    cover: { mode: "media", mediaId: "planetary-cover" },
  },
  media: {
    gallery: [
      {
        id: "planetary-cover",
        src: "/assets/planetary-scene.webp",
        alt: "Planet and moon in a dark space environment",
        kind: "render",
        role: "cover",
        source: "author-created",
      },
    ],
  },
};

describe("normalized project content contract", () => {
  it("accepts a valid artwork record", () => {
    expect(validateProjectRecord(validProject)).toEqual({
      valid: true,
      issues: [],
    });
  });

  it("allows maturity to remain explicitly unassessed", () => {
    expect(projectMaturities).toContain("unassessed");
    const project = {
      ...validProject,
      lifecycle: { ...validProject.lifecycle, maturity: "unassessed" },
    };

    expect(validateProjectRecord(project).valid).toBe(true);
  });

  it("rejects missing identity, title and category fields", () => {
    const result = validateProjectRecord({
      ...validProject,
      id: "Not a valid id",
      slug: "",
      title: " ",
      categories: [],
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toEqual(
      expect.arrayContaining([
        "id must be a stable, URL-safe slug.",
        "slug must be a URL-safe slug.",
        "title is required.",
        "categories must contain at least one non-empty category.",
      ])
    );
  });

  it("rejects invalid lifecycle values instead of guessing maturity", () => {
    const result = validateProjectRecord({
      ...validProject,
      lifecycle: {
        status: "finished",
        maturity: "production-ish",
        visibility: "listed",
      },
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toEqual(
      expect.arrayContaining([
        "lifecycle.status is invalid.",
        "lifecycle.maturity is invalid.",
        "lifecycle.visibility is invalid.",
      ])
    );
  });

  it("requires meaningful alt text and media kind for gallery entries", () => {
    const result = validateProjectRecord({
      ...validProject,
      media: {
        gallery: [
          {
            src: "/assets/unknown.webp",
            alt: " ",
            kind: "",
            role: "poster",
            source: "generated",
          },
        ],
      },
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toEqual(
      expect.arrayContaining([
        "media.gallery[0].alt is required.",
        "media.gallery[0].kind is invalid.",
        "media.gallery[0].role is invalid.",
        "media.gallery[0].source is invalid.",
      ])
    );
  });

  it("requires media provenance and presentation role", () => {
    const result = validateProjectRecord({
      ...validProject,
      media: {
        gallery: [{
          id: "reference-image",
          src: "/assets/reference.webp",
          alt: "A technical reference image",
          kind: "reference",
        }],
      },
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toEqual(
      expect.arrayContaining([
        "media.gallery[0].role is invalid.",
        "media.gallery[0].source is invalid.",
      ])
    );
  });

  it("accepts interface and material studies as explicit media kinds", () => {
    for (const kind of ["interface", "material"]) {
      const result = validateProjectRecord({
        ...validProject,
        editorial: {
          ...validProject.editorial,
          featured: false,
          cover: undefined,
        },
        media: { gallery: [{
          id: `${kind}-study`,
          src: `/assets/${kind}.webp`,
          alt: `A ${kind} study`,
          kind,
          role: "gallery",
          source: "author-created",
        }] },
      });
      expect(result.valid).toBe(true);
    }
  });

  it("rejects media kinds outside the documented vocabulary", () => {
    const result = validateProjectRecord({
      ...validProject,
      media: {
        gallery: [{
          id: "unknown-image",
          src: "/assets/unknown.webp",
          alt: "A project image",
          kind: "final-final",
          role: "gallery",
          source: "author-created",
        }],
      },
    });

    expect(result.valid).toBe(false);
    expect(result.issues).toContain("media.gallery[0].kind is invalid.");
  });

  it("detects duplicate IDs and public slugs in a collection", () => {
    const second = {
      ...validProject,
      title: "Another title",
    };
    const result = validateProjectCollection([validProject, second]);

    expect(result.valid).toBe(false);
    expect(result.issues).toEqual(
      expect.arrayContaining([
        'projects[1]: duplicate id "planetary-scene".',
        'projects[1]: duplicate slug "planetary-scene".',
      ])
    );
  });

  it("requires an explicit cover treatment for featured projects", () => {
    const editorial = { ...validProject.editorial, cover: undefined };
    const result = validateProjectRecord({
      ...validProject,
      editorial: { ...editorial, featured: true },
    });
    expect(result.valid).toBe(false);
    expect(result.issues).toContain(
      "featured projects require an explicit editorial.cover treatment."
    );
  });

  it("accepts a deliberate typographic cover without media", () => {
    const project = {
      ...validProject,
      editorial: {
        ...validProject.editorial,
        cover: { mode: "typographic" },
      },
      media: { gallery: [] },
    };
    expect(validateProjectRecord(project).valid).toBe(true);
  });

  it("rejects a cover reference that does not resolve to a cover media item", () => {
    const project = {
      ...validProject,
      editorial: {
        ...validProject.editorial,
        cover: { mode: "media", mediaId: "missing-cover" },
      },
    };
    const result = validateProjectRecord(project);
    expect(result.valid).toBe(false);
    expect(result.issues).toContain(
      "editorial.cover.mediaId must reference an item in media.gallery."
    );
  });

  it("rejects duplicate media IDs and multiple cover roles", () => {
    const project = {
      ...validProject,
      media: {
        gallery: [
          ...validProject.media.gallery,
          {
            ...validProject.media.gallery[0],
            id: "planetary-cover",
          },
        ],
      },
    };
    const result = validateProjectRecord(project);
    expect(result.valid).toBe(false);
    expect(result.issues).toContain(
      "media.gallery[1].id must be unique within the project."
    );
    expect(result.issues).toContain(
      "media.gallery may contain at most one cover item."
    );
  });

  it("rejects non-array collection input", () => {
    expect(validateProjectCollection(null)).toEqual({
      valid: false,
      issues: ["Project collection must be an array."],
    });
  });

  it("validates flexible narrative sections without requiring fixed headings", () => {
    const project = {
      ...validProject,
      content: { overview: "A concise overview.", sections: [{ title: "Visual direction", body: "A verified editorial paragraph." }] },
    };
    expect(validateProjectRecord(project).valid).toBe(true);
  });

  it("rejects malformed narrative sections and technical code samples", () => {
    const project = {
      ...validProject,
      content: { sections: [{ title: " ", body: "" }] },
      technical: { tools: ["Blender", ""], codeSamples: [{ title: "Example", language: "", code: "" }] },
    };
    const result = validateProjectRecord(project);
    expect(result.valid).toBe(false);
    expect(result.issues).toEqual(expect.arrayContaining([
      "content.sections[0].title is required.",
      "content.sections[0].body is required.",
      "technical.tools must be an array of non-empty strings.",
      "technical.codeSamples[0].language is required.",
      "technical.codeSamples[0].code is required.",
    ]));
  });

  it("accepts verified repository, demo and local prototype link shapes", () => {
    const project = {
      ...validProject,
      links: [
        { kind: "repository", href: "https://github.com/example/project", label: "Source repository" },
        { kind: "demo", href: "https://example.com/demo", label: "Live demo" },
        { kind: "prototype", href: "/pizzeria-wireframes.html", label: "Clickable prototype" },
      ],
    };
    expect(validateProjectRecord(project).valid).toBe(true);
  });

  it("rejects unsafe or unsupported link destinations", () => {
    const project = {
      ...validProject,
      links: [
        { kind: "repository", href: "javascript:alert(1)", label: "Unsafe" },
        { kind: "download", href: "//example.com/file", label: "Unsupported" },
        { kind: "demo", href: "/../private", label: "Traversal" },
      ],
    };
    const result = validateProjectRecord(project);
    expect(result.valid).toBe(false);
    expect(result.issues).toEqual(expect.arrayContaining([
      "links[0].href must be an HTTPS URL or root-relative path.",
      "links[1].kind must be repository, demo or prototype.",
      "links[1].href must be an HTTPS URL or root-relative path.",
      "links[2].href must be an HTTPS URL or root-relative path.",
    ]));
  });

  it("validates video and GLB model media with project-wide stable IDs", () => {
    const project = {
      ...validProject,
      media: {
        ...validProject.media,
        video: [{ id: "turntable-video", src: "videos/turntable.mp4", title: "Turntable render" }],
        model3d: [{ id: "handheld-model", src: "/models/handheld.glb", format: "glb", title: "Handheld model" }],
      },
    };
    expect(validateProjectRecord(project).valid).toBe(true);
  });

  it("rejects unsafe media paths, duplicate IDs and unsupported model formats", () => {
    const project = {
      ...validProject,
      media: {
        ...validProject.media,
        video: [{ id: "planetary-cover", src: "javascript:alert(1)", title: "Unsafe video" }],
        model3d: [{ id: "bad-model", src: "../private/model.glb", format: "gltf", title: "Invalid model" }],
      },
    };
    const result = validateProjectRecord(project);
    expect(result.valid).toBe(false);
    expect(result.issues).toEqual(expect.arrayContaining([
      "media.video[0].id must be unique within the project.",
      "media.video[0].src must be a safe asset path or HTTPS URL.",
      "media.model3d[0].src must be a safe asset path or HTTPS URL.",
      "media.model3d[0].format must be glb.",
    ]));
  });

  it("rejects unsafe gallery destinations and null overview values", () => {
    const project = {
      ...validProject,
      content: { overview: null },
      media: {
        gallery: [{
          ...validProject.media.gallery[0],
          src: "javascript:alert(1)",
        }],
      },
    };
    const result = validateProjectRecord(project);
    expect(result.valid).toBe(false);
    expect(result.issues).toEqual(expect.arrayContaining([
      "content.overview must be a non-empty string when provided.",
      "media.gallery[0].src must be a safe asset path or HTTPS URL.",
    ]));
  });
});
