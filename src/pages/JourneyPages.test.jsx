import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Academic from "./Academic.jsx";
import TCC from "./TCC.jsx";
import Experience from "./Experience.jsx";
import InteractiveLab from "./InteractiveLab.jsx";

describe("portfolio journey pages", () => {
  it("describes academic work and links to the professional journey", () => {
    render(<MemoryRouter><Academic /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: "Estufa Inteligente" })).toBeInTheDocument();
    expect(screen.getByText("Ainda não iniciado")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver experiência/i })).toHaveAttribute("href", "/experience");
  });

  it("does not present the TCC as started or approved", () => {
    render(<MemoryRouter><TCC /></MemoryRouter>);
    expect(screen.getByText(/ainda não iniciado/i)).toBeInTheDocument();
    expect(screen.getByText(/não apresenta um tema fictício/i)).toBeInTheDocument();
  });

  it("shows the EGT role and confirmed start date without inventing duties", () => {
    render(<MemoryRouter><Experience /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: "EGT Engenharia" })).toBeInTheDocument();
    expect(screen.getByText(/Jovem Aprendiz · Desenvolvimento de Sistemas/)).toBeInTheDocument();
    expect(screen.getByText(/atividades, ferramentas e entregas serão detalhadas/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ver currículo completo/i })).toHaveAttribute("href", "/curriculo");
  });

  it("updates the visual playground and restores its default values", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><InteractiveLab /></MemoryRouter>);
    const radius = screen.getAllByRole("slider")[0];
    fireEvent.change(radius, { target: { value: "60" } });
    expect(screen.getByRole("img", { name: /raio 60px/i })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /restaurar parâmetros/i }));
    expect(screen.getByRole("img", { name: /raio 42px/i })).toBeInTheDocument();
  });
});
