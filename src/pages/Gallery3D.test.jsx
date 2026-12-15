import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { projects } from "../data/projects.js";
import Gallery3D from "./Gallery3D.jsx";

describe("3D specialty discovery", () => {
  it("shows only 3D projects and derives its specialty options from published metadata", () => {
    render(<MemoryRouter><Gallery3D /></MemoryRouter>);

    const threeDProjects = projects.filter((project) => project.area === "3d");
    const gallery = screen.getByRole("region", { name: /projetos por especialidade/i });
    const group = within(gallery).getByRole("group", { name: /filtrar projetos 3d por especialidade/i });

    expect(within(gallery).getByText(`${String(threeDProjects.length).padStart(2, "0")} PROJETOS`)).toBeInTheDocument();
    expect(within(group).getByRole("button", { name: "Todas" })).toHaveAttribute("aria-pressed", "true");
    expect(within(group).getByRole("button", { name: "Wireframe e topologia" })).toBeInTheDocument();
    expect(within(gallery).getByRole("link", { name: /cena planetária/i })).toBeInTheDocument();
    expect(within(gallery).queryByRole("link", { name: /nexo analytics/i })).not.toBeInTheDocument();
  });

  it("filters by specialty, updates the result count, and resets the selection", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Gallery3D /></MemoryRouter>);

    const gallery = screen.getByRole("region", { name: /projetos por especialidade/i });
    const group = within(gallery).getByRole("group", { name: /filtrar projetos 3d por especialidade/i });
    await user.click(within(group).getByRole("button", { name: "Wireframe e topologia" }));

    const matching = projects.filter((project) => project.area === "3d" && project.specialties?.includes("wireframe-topology"));
    expect(within(gallery).getByText(`${String(matching.length).padStart(2, "0")} PROJETOS`)).toBeInTheDocument();
    expect(within(gallery).getByRole("link", { name: /cena planetária/i })).toBeInTheDocument();
    expect(within(gallery).queryByRole("link", { name: /visualização atem mini pro/i })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Limpar filtro" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Limpar filtro" }));
    expect(within(gallery).getByText(`${String(projects.filter((project) => project.area === "3d").length).padStart(2, "0")} PROJETOS`)).toBeInTheDocument();
  });

  it("links the procedural discipline to its real interactive demonstration without claiming Blender Geometry Nodes", () => {
    render(<MemoryRouter><Gallery3D /></MemoryRouter>);

    const procedural = document.getElementById("procedural");
    expect(procedural).not.toBeNull();
    expect(within(procedural).getAllByText(/não representa um projeto de Geometry Nodes no Blender/i).length).toBeGreaterThan(0);
    expect(within(procedural).getByRole("link", { name: /abrir laboratório interativo/i })).toHaveAttribute("href", "/lab");
  });

  it("shows specialty labels on project cards only when the project has specialties", () => {
    render(<MemoryRouter><Gallery3D /></MemoryRouter>);

    expect(screen.getAllByText("Wireframe e topologia").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("Visualização técnica").length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText("Animação").length).toBeGreaterThanOrEqual(2);
  });
});
