import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Highlights from "./Highlights.jsx";

describe("homepage project selection", () => {
  it("removes Estufa, features the TCC first and replaces its missing image with a clear progress message", () => {
    render(
      <MemoryRouter>
        <Highlights />
      </MemoryRouter>
    );

    const section = screen.getByRole("heading", { name: /ideias transformadas/i }).closest("section");
    expect(section).not.toBeNull();
    const links = within(section).getAllByRole("link");
    const projectLinks = links.filter((link) => link.classList.contains("project-card"));

    expect(projectLinks).toHaveLength(4);
    expect(projectLinks[0]).toHaveAttribute("href", "/work/code/tcc-etec");
    expect(within(section).getByRole("heading", { name: /ecossistema digital nsa 2\\.0 \\+ portal cps/i })).toBeInTheDocument();
    expect(within(section).getByText(/apresentação visual em desenvolvimento/i)).toBeInTheDocument();
    expect(within(section).getByText(/os protótipos e o processo de criação estão sendo organizados/i)).toBeInTheDocument();
    expect(within(section).getByText(/proposta acadêmica.*protótipos em desenvolvimento/i)).toBeInTheDocument();
    expect(within(section).queryByText(/estufa inteligente/i)).not.toBeInTheDocument();
    expect(within(section).getByRole("link", { name: /cena planetária/i })).toBeInTheDocument();
    expect(within(section).getByRole("link", { name: /engineering platform/i })).toBeInTheDocument();
  });
});
