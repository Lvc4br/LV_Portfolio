import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import RouteErrorBoundary from "./RouteErrorBoundary.jsx";

function BrokenRoute() {
  throw new Error("Chunk load failed");
}

describe("RouteErrorBoundary", () => {
  it("shows a recovery screen when a route fails to render", () => {
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    render(
      <RouteErrorBoundary>
        <BrokenRoute />
      </RouteErrorBoundary>
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Não foi possível abrir esta página." })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Voltar ao início" })).toHaveAttribute("href", import.meta.env.BASE_URL);
    expect(screen.getByRole("button", { name: "Recarregar página" })).toBeInTheDocument();
    expect(consoleError).toHaveBeenCalled();

    consoleError.mockRestore();
  });
});
