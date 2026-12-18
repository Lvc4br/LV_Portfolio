import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Navbar from "./Navbar.jsx";

function NavigationHarness() {
  return (
    <MemoryRouter initialEntries={["/"]}>
      <Navbar />
      <Routes>
        <Route path="/" element={<h1>Início</h1>} />
        <Route path="/work" element={<h1>Projetos</h1>} />
        <Route path="/about" element={<h1>About Luca</h1>} />
        <Route path="/contact" element={<h1>Contact Luca</h1>} />
        <Route path="/lab" element={<h1>Lab experiments</h1>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("editorial primary navigation", () => {
  it("exposes the links em português para Projetos, Sobre, Laboratório e Contato", () => {
    render(<NavigationHarness />);
    expect(screen.getByRole("link", { name: "LV Digital Works — Início" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "LV Digital Works — Início" })).toHaveTextContent("LV DIGITAL WORKS");
    expect(screen.getByRole("link", { name: "Projetos" })).toHaveAttribute("href", "/work");
    expect(screen.getByRole("link", { name: "Sobre" })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: "Laboratório" })).toHaveAttribute("href", "/lab");
    expect(screen.getByRole("link", { name: "Contato" })).toHaveAttribute("href", "/contact");
    expect(screen.getByRole("link", { name: /vamos conversar/i })).toHaveAttribute("href", "/contact");
  });

  it("navigates to work, about and contact and exposes the active route", async () => {
    const user = userEvent.setup();
    render(<NavigationHarness />);
    await user.click(screen.getByRole("link", { name: "Projetos" }));
    expect(await screen.findByRole("heading", { name: "Projetos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Projetos" })).toHaveAttribute("aria-current", "page");
    await user.click(screen.getByRole("link", { name: "Sobre" }));
    expect(await screen.findByRole("heading", { name: "About Luca" })).toBeInTheDocument();
    await user.click(screen.getByRole("link", { name: "Contato" }));
    expect(await screen.findByRole("heading", { name: "Contact Luca" })).toBeInTheDocument();
  });

  it("opens the mobile menu and closes it with Escape while restoring focus", async () => {
    const user = userEvent.setup();
    render(<NavigationHarness />);
    const menu = screen.getByRole("button", { name: "Menu" });
    await user.click(menu);
    expect(screen.getByRole("navigation", { name: "Navegação principal" })).toHaveClass("is-open");
    expect(screen.getByRole("button", { name: "Fechar" })).toHaveAttribute("aria-expanded", "true");
    screen.getByRole("link", { name: "Projetos" }).focus();
    await user.keyboard("{Escape}");
    expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
    expect(menu).toHaveFocus();
  });

  it("closes the mobile menu after selecting a destination", async () => {
    const user = userEvent.setup();
    render(<NavigationHarness />);
    await user.click(screen.getByRole("button", { name: "Menu" }));
    await user.click(screen.getByRole("link", { name: "Sobre" }));
    expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  });

  it("preserves the optional theme preference and browser chrome color", async () => {
    const user = userEvent.setup();
    localStorage.clear();
    localStorage.setItem("portfolio-theme", "dark");
    const themeColor = document.createElement("meta");
    themeColor.name = "theme-color";
    document.head.appendChild(themeColor);
    render(<NavigationHarness />);
    await user.click(screen.getByRole("button", { name: /mudar para o tema claro/i }));
    expect(document.documentElement).toHaveAttribute("data-theme", "light");
    expect(localStorage.getItem("portfolio-theme")).toBe("light");
    expect(themeColor).toHaveAttribute("content", "#F0EFEC");
    themeColor.remove();
    localStorage.clear();
  });
});
