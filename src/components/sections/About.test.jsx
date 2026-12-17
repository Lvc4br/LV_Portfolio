import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import About from "./About.jsx";

describe("home about statement", () => {
  it("introduces the individual practice and links to the editorial About and Contact pages", () => {
    render(<MemoryRouter><About /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /curioso com a imagem.*preciso com o sistema/i })).toBeInTheDocument();
    expect(screen.getByText(/criador independente/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /mais sobre luca/i })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: /iniciar uma conversa/i })).toHaveAttribute("href", "/contact");
  });
});
