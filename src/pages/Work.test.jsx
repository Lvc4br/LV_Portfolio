import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { projects } from "../data/projects.js";
import Work from "./Work.jsx";

describe("editorial work index", () => {
  it("renders the complete catalog with editorial project rows", () => {
    render(<MemoryRouter><Work /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /a practice in progress/i })).toBeInTheDocument();
    expect(screen.getByText(`${projects.length} projects in view`)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /atem mini pro/i })[0]).toHaveAttribute("href", "/work/3d/atem-mini-pro");
    expect(screen.getByRole("group", { name: /project categories/i })).toBeInTheDocument();
  });

  it("filters the project collection by category", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Work /></MemoryRouter>);
    await user.click(screen.getByRole("button", { name: "3D & Digital Art" }));
    const count = projects.filter((project) => project.area === "3d").length;
    expect(screen.getByText(`${count} projects in view`)).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: /atem mini pro/i }).length).toBeGreaterThan(0);
    expect(screen.queryByRole("link", { name: /nexo analytics/i })).not.toBeInTheDocument();
  });

  it("preserves status and portfolio-tier filters and combines them", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Work /></MemoryRouter>);
    await user.selectOptions(screen.getByLabelText("Filter by project state"), "Complete");
    const completeCount = projects.filter((project) => project.status === "Complete").length;
    expect(screen.getByText(`${completeCount} projects in view`)).toBeInTheDocument();

    await user.selectOptions(screen.getByLabelText("Filter by project type"), "tool");
    const matching = projects.filter((project) => project.status === "Complete" && project.portfolioTier === "tool").length;
    expect(screen.getByText(`${matching} projects in view`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /reset filters/i })).toBeInTheDocument();
  });

  it("combines categories with status and resets every filter dimension", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Work /></MemoryRouter>);
    await user.click(screen.getByRole("button", { name: "Software & Engineering" }));
    await user.selectOptions(screen.getByLabelText("Filter by project state"), "In progress");
    expect(screen.getByText(/projects in view/)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /reset filters/i }));
    expect(screen.getByText(`${projects.length} projects in view`)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "All work" })).toHaveAttribute("aria-pressed", "true");
  });
});
