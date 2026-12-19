import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Footer from "./Footer.jsx";

vi.mock("../../lib/analytics.js", () => ({
  default: { track: vi.fn() },
}));

describe("global footer", () => {
  it("presents professional identity, grouped navigation, networks and CV access", () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);

    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /luca toniolo.*início/i })).toHaveAttribute("href", "/");
    expect(screen.getByText(/desenvolvimento de sistemas, tecnologia criativa e computação gráfica 3d/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver currículo completo/i })).toHaveAttribute("href", "/curriculo");

    const navigation = screen.getByRole("navigation", { name: "Navegação do rodapé" });
    expect(navigation).toHaveTextContent("Projetos");
    expect(navigation).toHaveTextContent("Jornada");
    expect(navigation).toHaveTextContent("Laboratório");

    const networks = screen.getByRole("navigation", { name: "Redes profissionais e contato" });
    for (const label of ["GitHub", "LinkedIn", "ArtStation", "Behance", "The Rookies", "Contato"]) {
      expect(networks).toHaveTextContent(label);
    }

    expect(screen.getByRole("link", { name: "Privacidade" })).toHaveAttribute("href", "/privacidade");
  });
});
