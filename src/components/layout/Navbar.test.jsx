import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Navbar from "./Navbar.jsx";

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

  it("returns focus to the menu trigger when Escape closes the mobile menu", async () => {
    const user = userEvent.setup();
    render(<NavigationHarness />);

    const menuButton = screen.getByRole("button", { name: "Menu" });
    await user.click(menuButton);
    expect(menuButton).toHaveAttribute("aria-expanded", "true");

    screen.getByRole("link", { name: "Projetos" }).focus();
    await user.keyboard("{Escape}");

    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menuButton).toHaveFocus();
  });
  it("starts observing home anchors when the lazy-loaded sections appear", async () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    class MockIntersectionObserver {
      observe = observe;
      disconnect = disconnect;
      constructor() {}
    }
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);

    const { unmount } = render(
      <MemoryRouter initialEntries={["/"]}>
        <Navbar />
      </MemoryRouter>
    );

    expect(observe).not.toHaveBeenCalled();
    const about = document.createElement("section");
    about.id = "about";
    const contact = document.createElement("section");
    contact.id = "contact";
    document.body.append(about, contact);

    await waitFor(() => expect(observe).toHaveBeenCalledTimes(2));
    expect(observe).toHaveBeenCalledWith(about);
    expect(observe).toHaveBeenCalledWith(contact);

    unmount();
    expect(disconnect).toHaveBeenCalled();
    about.remove();
    contact.remove();
    vi.unstubAllGlobals();
  });
});
