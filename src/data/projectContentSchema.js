export const projectTypes = [
  "artwork",
  "software",
  "technical-art",
  "study",
  "case-study",
];

export const projectStatuses = [
  "planned",
  "in-progress",
  "completed",
  "archived",
];

export const projectMaturities = [
  "unassessed",
  "exploratory",
  "documented",
  "prototype",
  "validated",
  "production",
];

export const projectVisibilities = ["public", "unlisted", "private"];

export const projectMediaKinds = [
  "render", "screenshot", "reference", "concept",
  "diagram", "wireframe", "video", "model", "interface", "material",
];

export const projectMediaRoles = [
  "cover", "gallery", "process", "technical-evidence",
];

export const projectMediaSources = [
  "author-created", "external-reference", "prototype-capture",
];

const isRecord = (value) =>
  value !== null && typeof value === "object" && !Array.isArray(value);

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim().length > 0;

const isStringArray = (value) =>
  Array.isArray(value) && value.every(isNonEmptyString);

const isSafeAssetPath = (value) => {
  if (!isNonEmptyString(value) || [...value].some((char) => char.charCodeAt(0) <= 0x20 || char.charCodeAt(0) === 0x7f)) return false;
  if (/^https:\/\//i.test(value)) {
    try { return new URL(value).protocol === "https:"; } catch { return false; }
  }
  if (value.startsWith("//") || /^[a-z][a-z0-9+.-]*:/i.test(value)) return false;
  return !value.split("/").includes("..");
};

const isSafeLinkHref = (value) => {
  if (!isNonEmptyString(value) || [...value].some((char) => char.charCodeAt(0) <= 0x20 || char.charCodeAt(0) === 0x7f)) return false;
  if (/^https:\/\//i.test(value)) {
    try { return new URL(value).protocol === "https:"; } catch { return false; }
  }
  return value.startsWith("/") && !value.startsWith("//") && !value.split("/").includes("..");
};

export function validateProjectRecord(project) {
  const issues = [];

  if (!isRecord(project)) {
    return { valid: false, issues: ["Project must be an object."] };
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.id ?? "")) {
    issues.push("id must be a stable, URL-safe slug.");
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug ?? "")) {
    issues.push("slug must be a URL-safe slug.");
  }

  if (!isNonEmptyString(project.title)) {
    issues.push("title is required.");
  }

  if (!projectTypes.includes(project.type)) {
    issues.push(`type must be one of: ${projectTypes.join(", ")}.`);
  }

  if (!isStringArray(project.categories) || project.categories.length === 0) {
    issues.push("categories must contain at least one non-empty category.");
  }

  if (!isRecord(project.lifecycle)) {
    issues.push("lifecycle is required.");
  } else {
    if (!projectStatuses.includes(project.lifecycle.status)) {
      issues.push("lifecycle.status is invalid.");
    }
    if (!projectMaturities.includes(project.lifecycle.maturity)) {
      issues.push("lifecycle.maturity is invalid.");
    }
    if (!projectVisibilities.includes(project.lifecycle.visibility)) {
      issues.push("lifecycle.visibility is invalid.");
    }
  }

  if (!isRecord(project.editorial)) {
    issues.push("editorial is required.");
  } else if (!isNonEmptyString(project.editorial.summary)) {
    issues.push("editorial.summary is required.");
  }

  if (
    project.editorial &&
    project.editorial.tier !== undefined &&
    !["flagship", "tool", "study"].includes(project.editorial.tier)
  ) {
    issues.push("editorial.tier must be flagship, tool or study.");
  }

  if (
    project.editorial &&
    project.editorial.featured !== undefined &&
    typeof project.editorial.featured !== "boolean"
  ) {
    issues.push("editorial.featured must be a boolean when provided.");
  }

  if (
    project.editorial?.featured === true &&
    project.editorial.cover === undefined
  ) {
    issues.push("featured projects require an explicit editorial.cover treatment.");
  }

  const cover = project.editorial?.cover;
  if (cover !== undefined && cover !== null) {
    if (!isRecord(cover) || !["media", "typographic"].includes(cover.mode)) {
      issues.push("editorial.cover.mode must be media or typographic.");
    } else if (cover.mode === "media" && !isNonEmptyString(cover.mediaId)) {
      issues.push("editorial.cover.mediaId is required for media covers.");
    } else if (cover.mode === "typographic" && cover.mediaId !== undefined) {
      issues.push("typographic covers must not reference editorial.cover.mediaId.");
    }
  }

  if (project.media !== undefined && !isRecord(project.media)) {
    issues.push("media must be an object when provided.");
  }

  const gallery = project.media?.gallery;
  const mediaIds = new Set();
  let coverCount = 0;
  if (gallery !== undefined) {
    if (!Array.isArray(gallery)) {
      issues.push("media.gallery must be an array.");
    } else {
      gallery.forEach((item, index) => {
        if (!isRecord(item)) {
          issues.push(`media.gallery[${index}] must be an object.`);
          return;
        }
        if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id ?? "")) {
          issues.push(`media.gallery[${index}].id must be a stable, URL-safe slug.`);
        } else if (mediaIds.has(item.id)) {
          issues.push(`media.gallery[${index}].id must be unique within the project.`);
        } else {
          mediaIds.add(item.id);
        }
        if (!isNonEmptyString(item.src)) {
          issues.push(`media.gallery[${index}].src is required.`);
        }
        if (!isNonEmptyString(item.alt)) {
          issues.push(`media.gallery[${index}].alt is required.`);
        }
        if (!projectMediaKinds.includes(item.kind)) {
          issues.push(`media.gallery[${index}].kind is invalid.`);
        }
        if (!projectMediaRoles.includes(item.role)) {
          issues.push(`media.gallery[${index}].role is invalid.`);
        } else if (item.role === "cover") {
          coverCount += 1;
        }
        if (!projectMediaSources.includes(item.source)) {
          issues.push(`media.gallery[${index}].source is invalid.`);
        }
      });
      if (coverCount > 1) {
        issues.push("media.gallery may contain at most one cover item.");
      }
    }
  }

  if (cover?.mode === "media") {
    const coverItem = Array.isArray(gallery)
      ? gallery.find((item) => isRecord(item) && item.id === cover.mediaId)
      : undefined;
    if (!coverItem) {
      issues.push("editorial.cover.mediaId must reference an item in media.gallery.");
    } else if (coverItem.role !== "cover") {
      issues.push("editorial.cover.mediaId must reference a media item with role cover.");
    }
  }

  if (project.content !== undefined) {
    if (!isRecord(project.content)) {
      issues.push("content must be an object when provided.");
    } else {
      if (project.content.overview !== undefined && project.content.overview !== null && !isNonEmptyString(project.content.overview)) {
        issues.push("content.overview must be a non-empty string when provided.");
      }
      const sections = project.content.sections;
      if (sections !== undefined && !Array.isArray(sections)) {
        issues.push("content.sections must be an array when provided.");
      } else if (Array.isArray(sections)) {
        sections.forEach((section, index) => {
          if (!isRecord(section)) {
            issues.push(`content.sections[${index}] must be an object.`);
            return;
          }
          if (!isNonEmptyString(section.title)) issues.push(`content.sections[${index}].title is required.`);
          if (!isNonEmptyString(section.body)) issues.push(`content.sections[${index}].body is required.`);
        });
      }
    }
  }

  if (project.technical !== undefined) {
    if (!isRecord(project.technical)) {
      issues.push("technical must be an object when provided.");
    } else {
      if (project.technical.tools !== undefined && !isStringArray(project.technical.tools)) {
        issues.push("technical.tools must be an array of non-empty strings.");
      }
      const codeSamples = project.technical.codeSamples;
      if (codeSamples !== undefined && !Array.isArray(codeSamples)) {
        issues.push("technical.codeSamples must be an array when provided.");
      } else if (Array.isArray(codeSamples)) {
        codeSamples.forEach((sample, index) => {
          if (!isRecord(sample)) {
            issues.push(`technical.codeSamples[${index}] must be an object.`);
            return;
          }
          for (const field of ["title", "language", "code"]) {
            if (!isNonEmptyString(sample[field])) issues.push(`technical.codeSamples[${index}].${field} is required.`);
          }
          if (sample.note !== undefined && sample.note !== null && !isNonEmptyString(sample.note)) {
            issues.push(`technical.codeSamples[${index}].note must be non-empty when provided.`);
          }
        });
      }
    }
  }

  if (project.links !== undefined) {
    if (!Array.isArray(project.links)) {
      issues.push("links must be an array when provided.");
    } else {
      project.links.forEach((link, index) => {
        if (!isRecord(link)) {
          issues.push(`links[${index}] must be an object.`);
          return;
        }
        if (!["repository", "demo", "prototype"].includes(link.kind)) {
          issues.push(`links[${index}].kind must be repository, demo or prototype.`);
        }
        if (!isSafeLinkHref(link.href)) {
          issues.push(`links[${index}].href must be an HTTPS URL or root-relative path.`);
        }
        if (!isNonEmptyString(link.label)) issues.push(`links[${index}].label is required.`);
      });
    }
  }

  if (project.media?.video !== undefined && !Array.isArray(project.media.video)) {
    issues.push("media.video must be an array when provided.");
  } else if (Array.isArray(project.media?.video)) {
    project.media.video.forEach((item, index) => {
      if (!isRecord(item)) {
        issues.push(`media.video[${index}] must be an object.`);
        return;
      }
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id ?? "")) {
        issues.push(`media.video[${index}].id must be a stable, URL-safe slug.`);
      } else if (mediaIds.has(item.id)) {
        issues.push(`media.video[${index}].id must be unique within the project.`);
      } else mediaIds.add(item.id);
      if (!isSafeAssetPath(item.src)) issues.push(`media.video[${index}].src must be a safe asset path or HTTPS URL.`);
      if (!isNonEmptyString(item.title)) issues.push(`media.video[${index}].title is required.`);
    });
  }

  if (project.media?.model3d !== undefined && !Array.isArray(project.media.model3d)) {
    issues.push("media.model3d must be an array when provided.");
  } else if (Array.isArray(project.media?.model3d)) {
    project.media.model3d.forEach((item, index) => {
      if (!isRecord(item)) {
        issues.push(`media.model3d[${index}] must be an object.`);
        return;
      }
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id ?? "")) {
        issues.push(`media.model3d[${index}].id must be a stable, URL-safe slug.`);
      } else if (mediaIds.has(item.id)) {
        issues.push(`media.model3d[${index}].id must be unique within the project.`);
      } else mediaIds.add(item.id);
      if (!isSafeAssetPath(item.src)) issues.push(`media.model3d[${index}].src must be a safe asset path or HTTPS URL.`);
      if (item.format !== "glb") issues.push(`media.model3d[${index}].format must be glb.`);
      if (!isNonEmptyString(item.title)) issues.push(`media.model3d[${index}].title is required.`);
    });
  }

  return { valid: issues.length === 0, issues };
}

export function validateProjectCollection(projects) {
  if (!Array.isArray(projects)) {
    return {
      valid: false,
      issues: ["Project collection must be an array."],
    };
  }

  const issues = [];
  const ids = new Set();
  const slugs = new Set();

  projects.forEach((project, index) => {
    const result = validateProjectRecord(project);
    result.issues.forEach((issue) => {
      issues.push(`projects[${index}]: ${issue}`);
    });

    if (isRecord(project)) {
      if (isNonEmptyString(project.id)) {
        if (ids.has(project.id)) {
          issues.push(`projects[${index}]: duplicate id "${project.id}".`);
        }
        ids.add(project.id);
      }

      if (isNonEmptyString(project.slug)) {
        if (slugs.has(project.slug)) {
          issues.push(`projects[${index}]: duplicate slug "${project.slug}".`);
        }
        slugs.add(project.slug);
      }
    }
  });

  return { valid: issues.length === 0, issues };
}
