import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Home from "./Home.jsx";

describe("homepage project-first structure", () => {
  it("presents the identity, real project selection, about section and contact", () => {
    const { container } = render(
      <MemoryRouter initialEntries={["/"]}>
        <Home />
      </MemoryRouter>
    );

    expect(container.querySelector("#hero-title")).toHaveTextContent("3D × CÓDIGO");
    expect(screen.getByRole("heading", { name: /trabalho real, processo documentado/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ATEM Mini Pro/i })).toHaveAttribute(
      "href",
      "/work/3d/atem-mini-pro"
    );
    expect(screen.getByRole("link", { name: /Estufa Inteligente/i })).toHaveAttribute(
      "href",
      "/work/code/estufa-inteligente"
    );
    expect(screen.getByRole("img", { name: /registro fotográfico do protótipo colaborativo da Estufa Inteligente/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /SFI/i })).toHaveAttribute(
      "href",
      "/work/code/sfi"
    );
    expect(screen.getByRole("heading", { name: /Atuo entre desenvolvimento de sistemas/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /Vamos construir algo claro/i })).toBeInTheDocument();
  });

  it("keeps the homepage focused instead of repeating the old generic teasers", () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    expect(screen.queryByRole("heading", { name: /demonstração de código/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: /explore o modelo/i })).not.toBeInTheDocument();
  });
});

describe("homepage featured projects", () => {
  it("lets visitors choose a featured project without automatic rotation", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );

    const nextProject = screen.getByRole("button", { name: /Mostrar projeto Planetary Scene/i });
    await user.click(nextProject);

    expect(nextProject).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Planetary Scene")).toBeInTheDocument();
  });
});
