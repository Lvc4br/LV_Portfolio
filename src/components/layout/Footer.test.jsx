import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Footer from "./Footer.jsx";

describe("rodapé editorial", () => {
  it("renderiza a chamada para iniciar uma conversa", () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);
    expect(screen.getByText("06 / VAMOS CONVERSAR")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tem uma ideia que vale a pena desenvolver?" })).toBeInTheDocument();
    expect(screen.getByText(/oportunidades, colaborações e conversas/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /entre em contato/i })).toHaveAttribute("href", "/contact");
  });

  it("exibe a identidade do portfólio, direitos autorais e destinos profissionais", () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "LV Digital Works, início" })).toHaveAttribute("href", "/");
    expect(screen.getByText(/PRÁTICA DIGITAL INDEPENDENTE/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /GITHUB/ })).toHaveAttribute("href", "https://github.com/Lvc4br");
    expect(screen.getByRole("link", { name: /LINKEDIN/ })).toHaveAttribute("href", "https://www.linkedin.com/in/luca-toniolo/");
    expect(screen.getByRole("link", { name: /BEHANCE/ })).toHaveAttribute("href", "https://www.behance.net/Toniolo_Luca");
  });
});
