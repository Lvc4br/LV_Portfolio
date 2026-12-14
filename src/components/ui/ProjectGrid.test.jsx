import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { projects } from "../../data/projects.js";
import ProjectGrid from "./ProjectGrid.jsx";

describe("project card technical previews", () => {
  it("renders documented architecture nodes for software projects without screenshots", () => {
    const selected = projects.filter((project) =>
      ["engineering-platform", "sfi", "nexo-analytics"].includes(project.id)
    );

    render(<MemoryRouter><ProjectGrid projects={selected} /></MemoryRouter>);

    expect(screen.getByText("Marcos de engenharia")).toBeInTheDocument();
    expect(screen.getByText("Arquitetura do núcleo financeiro")).toBeInTheDocument();
    expect(screen.getByText("Fluxo de telemetria")).toBeInTheDocument();
    expect(screen.getByText("M3")).toBeInTheDocument();
    expect(screen.getByText("API FastAPI")).toBeInTheDocument();
    expect(screen.getByText("SDK de eventos")).toBeInTheDocument();
  });

  it("keeps real project media ahead of a technical diagram when media exists", () => {
    const atem = projects.find((project) => project.id === "atem-mini-pro");

    render(<MemoryRouter><ProjectGrid projects={[atem]} /></MemoryRouter>);

    expect(screen.getByRole("img", { name: /renderização 3d de um switcher de vídeo atem mini pro/i })).toBeInTheDocument();
    expect(screen.queryByText("MAPA TÉCNICO")).not.toBeInTheDocument();
  });
});
