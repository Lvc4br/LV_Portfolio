import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { projects } from "../data/projects.js";
import Work from "./Work.jsx";

const countLabel = (predicate = () => true) =>
  `${String(projects.filter(predicate).length).padStart(2, "0")} PROJETOS`;

describe("work index", () => {
  it("shows the full project catalogue and its total count", () => {
    render(<MemoryRouter><Work /></MemoryRouter>);

    expect(screen.getByRole("heading", { name: /ideias que ganham forma/i })).toBeInTheDocument();
    expect(screen.getByText(countLabel())).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /atem mini pro/i })).toHaveAttribute(
      "href",
      "/work/3d/atem-mini-pro"
    );
    expect(screen.getByRole("group", { name: /filtrar projetos por área/i })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /filtrar projetos por situação/i })).toBeInTheDocument();
    expect(screen.getByRole("group", { name: /filtrar projetos por tipo/i })).toBeInTheDocument();
  });

  it("filters projects by progress stage and updates the live count", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Work /></MemoryRouter>);

    await user.click(screen.getByRole("button", { name: "Concluídos" }));
    expect(screen.getByText(countLabel((project) => project.status === "Complete"))).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /atem mini pro/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /nexo analytics/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Em andamento" }));
    expect(screen.getByText(countLabel((project) => project.status === "In progress"))).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /nexo analytics/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Estudos e planejados" }));
    expect(screen.getByText(countLabel((project) => ["Planned", "Archive", "Unspecified"].includes(project.status)))).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /fundamentos de java/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Todos", exact: true }));
    expect(screen.getByText(countLabel())).toBeInTheDocument();
  });

  it("combines area and status filters without losing the selected state", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Work /></MemoryRouter>);

    const areaGroup = screen.getByRole("group", { name: /filtrar projetos por área/i });
    const statusGroup = screen.getByRole("group", { name: /filtrar projetos por situação/i });

    await user.click(within(areaGroup).getByRole("button", { name: "3D" }));
    const threeDCount = projects.filter((project) => project.area === "3d").length;
    expect(screen.getByText(`${String(threeDCount).padStart(2, "0")} PROJETOS`)).toBeInTheDocument();
    expect(within(areaGroup).getByRole("button", { name: "3D" })).toHaveAttribute("aria-pressed", "true");
    expect(within(statusGroup).getByRole("button", { name: "Todos", exact: true })).toHaveAttribute("aria-pressed", "true");
    expect(screen.queryByRole("link", { name: /nexo analytics/i })).not.toBeInTheDocument();

    await user.click(within(statusGroup).getByRole("button", { name: "Concluídos" }));
    const matching = projects.filter((project) => project.area === "3d" && project.status === "Complete");
    expect(screen.getByText(`${String(matching.length).padStart(2, "0")} PROJETOS`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Limpar filtros" })).toBeInTheDocument();
  });

  it("filters projects by portfolio tier and combines tier with area and status", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Work /></MemoryRouter>);
    const tierGroup = screen.getByRole("group", { name: /filtrar projetos por tipo/i });
    const areaGroup = screen.getByRole("group", { name: /filtrar projetos por área/i });
    const statusGroup = screen.getByRole("group", { name: /filtrar projetos por situação/i });

    await user.click(within(tierGroup).getByRole("button", { name: "Ferramentas" }));
    const tools = projects.filter((project) => project.portfolioTier === "tool");
    expect(screen.getByText(`${String(tools.length).padStart(2, "0")} PROJETOS`)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /universal ci\/cd/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /mouseTarget/i })).not.toBeInTheDocument();

    await user.click(within(areaGroup).getByRole("button", { name: "Programação" }));
    await user.click(within(statusGroup).getByRole("button", { name: "Em andamento" }));
    const matching = projects.filter((project) => project.portfolioTier === "tool" && project.area === "code" && project.status === "In progress");
    expect(screen.getByText(`${String(matching.length).padStart(2, "0")} PROJETOS`)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(screen.getByText(countLabel())).toBeInTheDocument();
    expect(within(tierGroup).getByRole("button", { name: "Todos os tipos" })).toHaveAttribute("aria-pressed", "true");
  });

  it("filters programming projects and clears both filter dimensions", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Work /></MemoryRouter>);

    await user.click(screen.getByRole("button", { name: "Programação" }));
    expect(screen.getByRole("link", { name: /nexo analytics/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /atem mini pro/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(screen.getByText(countLabel())).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Todas as áreas" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Todos", exact: true })).toHaveAttribute("aria-pressed", "true");
  });
  it("groups the complete catalogue into editorial project tiers", () => {
    render(<MemoryRouter><Work /></MemoryRouter>);

    const flagship = screen.getByRole("region", { name: "Projetos principais" });
    const tools = screen.getByRole("region", { name: "Ferramentas e sistemas" });
    const studies = screen.getByRole("region", { name: "Estudos e experimentos" });

    expect(within(flagship).getAllByRole("link")).toHaveLength(
      projects.filter((project) => project.portfolioTier === "flagship").length
    );
    expect(within(tools).getAllByRole("link")).toHaveLength(
      projects.filter((project) => project.portfolioTier === "tool").length
    );
    expect(within(studies).getAllByRole("link")).toHaveLength(
      projects.filter((project) => project.portfolioTier === "study").length
    );
  });

  it("shows only the selected editorial group when filtering by project type", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Work /></MemoryRouter>);

    await user.click(screen.getByRole("button", { name: "Ferramentas" }));

    expect(screen.getByRole("region", { name: "Ferramentas e sistemas" })).toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Projetos principais" })).not.toBeInTheDocument();
    expect(screen.queryByRole("region", { name: "Estudos e experimentos" })).not.toBeInTheDocument();
  });

});