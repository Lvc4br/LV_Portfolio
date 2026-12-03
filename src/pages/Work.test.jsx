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

  it("filters projects by progress stage and updates the live count", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Work /></MemoryRouter>);

    await user.click(screen.getByRole("button", { name: "Concluídos" }));
    expect(screen.getByText("06 PROJETOS")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /atem mini pro/i })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /nexo analytics/i })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Em andamento" }));
    expect(screen.getByText("07 PROJETOS")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /nexo analytics/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Estudos e planejados" }));
    expect(screen.getByText("02 PROJETOS")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /fundamentos de java/i })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Todos" }));
    expect(screen.getByText("15 PROJETOS")).toBeInTheDocument();
  });
});
