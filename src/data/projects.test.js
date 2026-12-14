import { describe, expect, it } from "vitest";
import { projects, projectStatusOrder, sortProjects } from "./projects.js";
import { ptBRProjectContent } from "./ptBRProjectContent.js";

describe("project catalogue integrity", () => {
  it("defines evidence-backed disciplines and specialties for every 3D project", () => {
    const allowedDisciplines = new Set([
      "product-visualization",
      "animation",
      "architectural-research",
      "technical-visualization",
      "concept-design",
      "materials",
      "lighting",
      "composition",
    ]);
    const allowedSpecialties = new Set([
      "product-visualization",
      "animation",
      "technical-visualization",
      "material-lighting",
      "wireframe-topology",
    ]);
    const threeDProjects = projects.filter(({ area }) => area === "3d");

    threeDProjects.forEach((project) => {
      expect(Array.isArray(project.disciplines), project.id).toBe(true);
      expect(Array.isArray(project.specialties), project.id).toBe(true);
      project.disciplines.forEach((tag) => {
        expect(allowedDisciplines.has(tag), `${project.id}: unknown discipline ${tag}`).toBe(true);
      });
      project.specialties.forEach((tag) => {
        expect(allowedSpecialties.has(tag), `${project.id}: unknown specialty ${tag}`).toBe(true);
      });
    });
  });

  it("assigns every project to a curated portfolio tier", () => {
    const allowedTiers = new Set(["flagship", "tool", "study"]);
    projects.forEach((project) => {
      expect(allowedTiers.has(project.portfolioTier), project.id).toBe(true);
    });
    expect(projects.find(({ id }) => id === "engineering-platform")?.portfolioTier).toBe("flagship");
    expect(projects.find(({ id }) => id === "tcc-etec")?.portfolioTier).toBe("flagship");
    expect(projects.find(({ id }) => id === "collaboration-platform")?.portfolioTier).toBe("tool");
    expect(projects.find(({ id }) => id === "universal-cicd")?.portfolioTier).toBe("tool");
    expect(projects.find(({ id }) => id === "mouse-target")?.portfolioTier).toBe("study");
  });

  it("includes the recently audited GitHub studies with source links", () => {
    const repositories = {
      "mouse-target": "https://github.com/Lvc4br/MouseTarget",
      "galeria-fotos": "https://github.com/Lvc4br/Galeria",
      "game-tabuada": "https://github.com/Lvc4br/Game-da-Tabuada",
      "aprendizado-escolar-2025": "https://github.com/Lvc4br/Aprendizado-Escolar-2025",
      "csharp-learning": "https://github.com/Lvc4br/MicroSoftLearn",
      "sorveteria-etec": "https://github.com/Lvc4br/Projetos-PW-ETEC",
    };
    Object.entries(repositories).forEach(([id, url]) => {
      const project = projects.find((item) => item.id === id);
      expect(project?.repositoryUrl).toBe(url);
      expect(project?.portfolioTier).toBe("study");
    });
  });

  it("uses media versioned in the Sorveteria source repository", () => {
    const project = projects.find(({ id }) => id === "sorveteria-etec");

    expect(project?.portfolioTier).toBe("study");
    expect(project?.status).toBe("Archive");
    expect(project?.image).toContain("raw.githubusercontent.com/Lvc4br/Projetos-PW-ETEC/");
    expect(project?.gallery).toHaveLength(4);
    expect(project?.gallery.every((item) => item.src.includes("raw.githubusercontent.com/Lvc4br/Projetos-PW-ETEC/"))).toBe(true);
  });

  it("does not promote concept-only work into unsupported technical specialties", () => {
    const jewelry = projects.find(({ id }) => id === "jewelry");
    const colosseum = projects.find(({ id }) => id === "colosseum");
    const planetary = projects.find(({ id }) => id === "planetary-scene");

    expect(jewelry.specialties).toEqual([]);
    expect(colosseum.specialties).toEqual(["technical-visualization"]);
    expect(planetary.specialties).toContain("wireframe-topology");
  });

  it("connects the Playdate project to its committed GLB model", () => {
    const playdate = projects.find(({ id }) => id === "handheld-console");

    expect(playdate?.modelUrl).toBe(`${import.meta.env.BASE_URL}models/inbox/gameboy.glb`);
  });

  it("provides Brazilian Portuguese content for every published project", () => {
    const projectIds = projects.map(({ id }) => id);

    expect(Object.keys(ptBRProjectContent).sort()).toEqual([...projectIds].sort());

    projects.forEach((project) => {
      const localized = ptBRProjectContent[project.id];
      expect(localized?.title?.trim(), `${project.id} needs a Portuguese title`).toBeTruthy();
      expect(localized?.description?.trim(), `${project.id} needs a Portuguese description`).toBeTruthy();
    });
  });

  it("documents the scope and current evidence for every non-planned project", () => {
    projects.filter((project) => project.status !== "Planned").forEach((project) => {
      const sections = ptBRProjectContent[project.id]?.caseStudy;
      expect(Array.isArray(sections), project.id + " needs a case study").toBe(true);
      expect(sections.length, project.id + " needs at least three case-study sections").toBeGreaterThanOrEqual(3);
      expect(
        sections.some((section) => /resultado|evidência|entregável|demonstra|registro|evolução|escopo/i.test(section.title)),
        project.id + " needs an explicit outcome or evidence section"
      ).toBe(true);
      sections.forEach((section) => {
        expect(section.title?.trim(), project.id + " has an unnamed case-study section").toBeTruthy();
        expect(section.description?.trim(), project.id + " has an empty case-study section").toBeTruthy();
      });
    });
  });

  it("links active software projects to their verified source repositories", () => {
    const expectedRepositories = {
      "nexo-analytics": "https://github.com/Lvc4br/nexo-analytics",
      "java-lab": "https://github.com/Lvc4br/Java-Lab",
      sfi: "https://github.com/Lvc4br/SFI",
    };

    Object.entries(expectedRepositories).forEach(([id, url]) => {
      const project = projects.find((item) => item.id === id);
      expect(project?.repositoryUrl).toBe(url);
      expect(project?.repositoryLabel).toBeTruthy();
    });
    expect(projects.find(({ id }) => id === "java-lab")?.status).toBe("In progress");
  });

  it("links the Universal CI/CD study to its source and documents an approval-gated excerpt", () => {
    const project = projects.find(({ id }) => id === "universal-cicd");

    expect(project.repositoryUrl).toBe("https://github.com/Lvc4br/Especifica-o-Universal-CI-CD-");
    expect(project.codeSample.language).toBe("PowerShell");
    expect(project.codeSample.code).toContain("-Approve");
    expect(project.codeSample.code).toContain("-TimeoutSeconds");
  });

  it("uses unique, URL-safe project identifiers", () => {
    const ids = projects.map(({ id }) => id);

    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);

    ids.forEach((id) => {
      expect(id).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    });
  });

  it("provides the minimum metadata needed to present each project honestly", () => {
    projects.forEach((project) => {
      expect(project.title, project.id).toBeTruthy();
      expect(project.description, project.id).toBeTruthy();
      expect(Array.isArray(project.tools), project.id).toBe(true);
      if (project.status !== "Planned") {
        expect(project.tools.length, project.id).toBeGreaterThan(0);
      }
      expect(projectStatusOrder, project.id).toHaveProperty(project.status);
      if (project.image) {
        expect(project.imageAlt?.trim(), project.id).toBeTruthy();
      } else if (project.status !== "Planned") {
        expect(
          project.prototypeFile || project.visualLabel,
          `${project.id} needs a prototype or an honest visual placeholder`
        ).toBeTruthy();
      }
    });
  });

  it("provides meaningful alternative text for every gallery image", () => {
    projects.forEach((project) => {
      if (!project.gallery) return;

      expect(project.gallery.length, project.id).toBeGreaterThan(0);
      project.gallery.forEach((item, index) => {
        expect(item.src, `${project.id} gallery item ${index + 1}`).toBeTruthy();
        expect(
          item.alt?.trim(),
          `${project.id} gallery item ${index + 1} needs alternative text`
        ).toBeTruthy();
      });
    });
  });

  it("prioritizes portfolio tiers, then project status, without mutating the catalogue", () => {
    const originalOrder = projects.map(({ id }) => id);
    const sorted = sortProjects(projects);
    const tierOrder = { flagship: 1, tool: 2, study: 3 };

    expect(projects.map(({ id }) => id)).toEqual(originalOrder);
    expect(sorted).toHaveLength(projects.length);

    for (let index = 1; index < sorted.length; index += 1) {
      const previous = sorted[index - 1];
      const current = sorted[index];
      const previousTier = tierOrder[previous.portfolioTier] ?? 99;
      const currentTier = tierOrder[current.portfolioTier] ?? 99;

      expect(previousTier).toBeLessThanOrEqual(currentTier);
      if (previousTier === currentTier) {
        expect(projectStatusOrder[previous.status]).toBeLessThanOrEqual(
          projectStatusOrder[current.status]
        );
      }
    }

    expect(sorted[0].portfolioTier).toBe("flagship");
    expect(sorted.findIndex(({ portfolioTier }) => portfolioTier === "tool"))
      .toBeGreaterThan(sorted.findLastIndex(({ portfolioTier }) => portfolioTier === "flagship"));
    expect(sorted.findIndex(({ portfolioTier }) => portfolioTier === "study"))
      .toBeGreaterThan(sorted.findLastIndex(({ portfolioTier }) => portfolioTier === "tool"));
  });
});
