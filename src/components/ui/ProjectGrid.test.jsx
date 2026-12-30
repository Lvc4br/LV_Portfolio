import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import ProjectGrid from "./ProjectGrid.jsx";

describe("ProjectGrid covers", () => {
  it("uses the shared standard cover when a project has no image", () => {
    render(
      <MemoryRouter>
        <ProjectGrid projects={[{
          id: "project-without-image",
          title: "Projeto sem imagem",
          area: "code",
          category: "Code",
          status: "In progress",
          portfolioTier: "study",
          visual: "visual--tool",
          tools: ["JavaScript"],
        }]} />
      </MemoryRouter>,
    );

    const cover = screen.getByRole("img", { name: "Capa padrão de Projeto sem imagem" });
    expect(cover.getAttribute("src")).toMatch(/^data:image\/svg\+xml;base64,/);
  });
});
