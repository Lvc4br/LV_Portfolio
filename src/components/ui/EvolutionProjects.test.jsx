import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { projects } from "../../data/projects.js";
import EvolutionProjects from "./EvolutionProjects.jsx";

describe("EvolutionProjects", () => {
  it("shows repository-backed code excerpts for the selected projects", () => {
    render(
      <MemoryRouter>
        <EvolutionProjects projects={projects} />
      </MemoryRouter>
    );

    const section = screen.getByRole("region", { name: /projeto em evolução/i });
    expect(within(section).getByRole("heading", { name: "Engineering Platform" })).toBeInTheDocument();
    expect(within(section).getByRole("heading", { name: /sfi — sistema financeiro inteligente/i })).toBeInTheDocument();
    expect(within(section).getByRole("heading", { name: "Nexo Analytics" })).toBeInTheDocument();
    expect(within(section).getByRole("heading", { name: "Java Lab" })).toBeInTheDocument();
    expect(within(section).getByText(/make_demo_document/i)).toBeInTheDocument();
    expect(within(section).getByText(/formatMoney/i)).toBeInTheDocument();
    expect(within(section).getByText(/EVENT_NAME_PATTERN/i)).toBeInTheDocument();
    expect(within(section).getByText(/loadCatalog/i)).toBeInTheDocument();
  });

  it("links each featured project to its case study and source repository", () => {
    render(
      <MemoryRouter>
        <EvolutionProjects projects={projects} />
      </MemoryRouter>
    );

    expect(screen.getAllByRole("link", { name: /ver estudo de caso/i })).toHaveLength(4);
    expect(screen.getByRole("link", { name: /apps\/desktop\/main\.cpp/i })).toHaveAttribute(
      "href",
      "https://github.com/Lvc4br/engineering-platform/blob/main/apps/desktop/main.cpp"
    );
  });
});
