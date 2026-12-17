import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { projects } from "../data/projects.js";
import Work from "./Work.jsx";

describe("editorial work index", () => {
  it("renders the complete catalog with editorial project rows", () => {
    render(<MemoryRouter><Work /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /uma práticaem evolução/i })).toBeInTheDocument();
    expect(screen.getByText(`${projects.length} projetos exibidos`)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /atem mini pro/i })[0]).toHaveAttribute("href", "/work/3d/atem-mini-pro");
    expect(screen.getByRole("group", { name: /categorias de projetos/i })).toBeInTheDocument();
  });

  it("filters the project collection by category", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Work /></MemoryRouter>);
    await user.click(screen.getByRole("button", { name: "3D & Arte Digital" }));
    const count = projects.filter((project) => project.area === "3d").length;
    expect(screen.getByText(`${count} projetos exibidos`)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /atem mini pro/i }).length).toBeGreaterThan(0);
    expect(screen.queryByRole("link", { name: /nexo analytics/i })).not.toBeInTheDocument();
  });

  it("preserves status and portfolio-tier filters and combines them", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Work /></MemoryRouter>);
    await user.selectOptions(screen.getByLabelText("Filtrar por estado do projeto"), "Complete");
    const completeCount = projects.filter((project) => project.status === "Complete").length;
    expect(screen.getByText(`${completeCount} projetos exibidos`)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Filtrar por tipo de projeto"), "tool");
    const matching = projects.filter((project) => project.status === "Complete" && project.portfolioTier === "tool").length;
    expect(screen.getByText(`${matching} projetos exibidos`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /limpar filtros/i })).toBeInTheDocument();
  });

  it("combines categories with status and resets every filter dimension", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Work /></MemoryRouter>);
    await user.click(screen.getByRole("button", { name: "Software & Engenharia" }));
    await user.selectOptions(screen.getByLabelText("Filtrar por estado do projeto"), "In progress");
    expect(screen.getByText(/projetos exibidos/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /limpar filtros/i }));
    expect(screen.getByText(`${projects.length} projetos exibidos`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Todos os projetos" })).toHaveAttribute("aria-pressed", "true");
  });
});
