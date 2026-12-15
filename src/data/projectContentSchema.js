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

  if (project.media !== undefined && !isRecord(project.media)) {
    issues.push("media must be an object when provided.");
  }

  const gallery = project.media?.gallery;
  if (gallery !== undefined) {
    if (!Array.isArray(gallery)) {
      issues.push("media.gallery must be an array.");
    } else {
      gallery.forEach((item, index) => {
        if (!isRecord(item)) {
          issues.push(`media.gallery[${index}] must be an object.`);
          return;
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
        }
        if (!projectMediaSources.includes(item.source)) {
          issues.push(`media.gallery[${index}].source is invalid.`);
        }
      });
    }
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
