import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Navbar from "./components/layout/Navbar.jsx";

function RouteState() {
  const location = useLocation();
  return <output data-testid="route-state">{JSON.stringify(location.state || {})}</output>;
}

function NavigationHarness() {
  return (
    <MemoryRouter initialEntries={["/"]}>
      <Navbar />
      <RouteState />
      <Routes>
        <Route path="/" element={<h1>Início</h1>} />
        <Route path="/work" element={<h1>Projetos</h1>} />
        <Route path="/work/3d" element={<h1>Galeria 3D</h1>} />
        <Route path="/work/code" element={<h1>Programação</h1>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("primary navigation destinations", () => {
  it("exposes the expected destinations for all five navigation links", () => {
    render(<NavigationHarness />);

    expect(screen.getByRole("link", { name: "Projetos" })).toHaveAttribute("href", "/work");
    expect(screen.getByRole("link", { name: "3D" })).toHaveAttribute("href", "/work/3d");
    expect(screen.getByRole("link", { name: "Código" })).toHaveAttribute("href", "/work/code");
    expect(screen.getByRole("link", { name: "Sobre" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Contato" })).toHaveAttribute("href", "/");
  });

  it("navigates to projects, 3D and code and exposes the active route", async () => {
    const user = userEvent.setup();
    render(<NavigationHarness />);

    await user.click(screen.getByRole("link", { name: "Projetos" }));
    expect(await screen.findByRole("heading", { name: "Projetos" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Projetos" })).toHaveAttribute("aria-current", "page");

    await user.click(screen.getByRole("link", { name: "3D" }));
    expect(await screen.findByRole("heading", { name: "Galeria 3D" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "3D" })).toHaveAttribute("aria-current", "page");

    await user.click(screen.getByRole("link", { name: "Código" }));
    expect(await screen.findByRole("heading", { name: "Programação" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Código" })).toHaveAttribute("aria-current", "page");
  });

  it("keeps Sobre and Contato as in-page navigation requests", async () => {
    const user = userEvent.setup();
    render(<NavigationHarness />);

    await user.click(screen.getByRole("link", { name: "Sobre" }));
    expect(screen.getByTestId("route-state")).toHaveTextContent('{"scrollTo":"about"}');

    await user.click(screen.getByRole("link", { name: "Contato" }));
    expect(screen.getByTestId("route-state")).toHaveTextContent('{"scrollTo":"contact"}');
  });
});
