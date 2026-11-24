import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Work from "./Work.jsx";

describe("work index", () => {
  it("shows the full project catalogue and its total count", () => {
    render(
      <MemoryRouter>
        <Work />
      </MemoryRouter>
    );

    expect(screen.getByRole("heading", { name: /ideias que ganham forma/i })).toBeInTheDocument();
    expect(screen.getByText("15 PROJETOS")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /atem mini pro/i })).toHaveAttribute(
      "href",
      "/work/3d/atem-mini-pro"
    );
  });

  it("filters 3D and programming projects and updates the live count", async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Work />
      </MemoryRouter>
    );

    await user.click(screen.getByRole("button", { name: "3D" }));
    expect(screen.getByText("07 PROJETOS")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /coliseu/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /ice cream panda/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /programação e ux/i }));
    expect(screen.getByText("08 PROJETOS")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /ice cream panda/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /fundamentos de java/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /atem mini pro/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /todos os projetos/i }));
    expect(screen.getByText("15 PROJETOS")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /atem mini pro/i })).toBeInTheDocument();
  });
});
