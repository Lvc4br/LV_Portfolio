import { render, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Highlights from "./Highlights.jsx";

describe("homepage project selection", () => {
  it("removes Estufa, features the TCC first and presents its development status clearly", () => {
    render(<MemoryRouter><Highlights /></MemoryRouter>);

    const section = screen.getByRole("heading", { name: /ideias transformadas/i }).closest("section");
    expect(section).not.toBeNull();
    const links = within(section).getAllByRole("link");
    const projectLinks = links.filter((link) => link.classList.contains("project-card"));

    expect(projectLinks).toHaveLength(3);
    expect(projectLinks[0]).toHaveAttribute("href", "/work/3d/atem-mini-pro");
    expect(within(section).getByRole("heading", { name: /ecossistema digital nsa 2\.0 \+ portal cps/i })).toBeInTheDocument();
    expect(within(section).getByText(/identidade visual em desenvolvimento/i)).toBeInTheDocument();
    expect(within(section).getByText(/proposta acadêmica.*protótipos em desenvolvimento/i)).toBeInTheDocument();
    expect(within(section).queryByText(/estufa inteligente/i)).not.toBeInTheDocument();
    expect(within(section).getByRole("link", { name: /cena planetária/i })).toBeInTheDocument();
    expect(within(section).getByRole("link", { name: /engineering platform/i })).toBeInTheDocument();
  });
});
