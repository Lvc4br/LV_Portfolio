import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import Privacy from "./Privacy.jsx";

afterEach(() => {
  cleanup();
  localStorage.clear();
  delete window.__nexoAnalyticsDisabled;
});

describe("Privacy analytics preference", () => {
  it("documents the portfolio form and does not publish a direct email contact", () => {
    render(<Privacy />);
    expect(screen.getByText(/enquanto o formulário estiver desabilitado/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /perfil público no linkedin/i })).toHaveAttribute("href", "https://www.linkedin.com/in/luca-toniolo/");
    expect(screen.queryByRole("link", { name: /lucatoniolo\.br@gmail\.com/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Getform/i)).not.toBeInTheDocument();
  });
  it("persists the Nexo opt-out and applies it to the current page session", () => {
    render(<Privacy />);
    const disableButton = screen.getByRole("button", { name: /desativar métricas nexo/i });

    fireEvent.click(disableButton);

    expect(localStorage.getItem("portfolio-analytics-opt-out")).toBe("true");
    expect(window.__nexoAnalyticsDisabled).toBe(true);
    expect(screen.getByRole("button", { name: /reativar métricas nexo/i })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(/métricas nexo desativadas neste navegador/i)).toBeInTheDocument();
  });

  it("explains that re-enabling metrics requires a reload", () => {
    localStorage.setItem("portfolio-analytics-opt-out", "true");
    render(<Privacy />);

    fireEvent.click(screen.getByRole("button", { name: /reativar métricas nexo/i }));

    expect(localStorage.getItem("portfolio-analytics-opt-out")).toBe("false");
    expect(window.__nexoAnalyticsDisabled).toBe(false);
    expect(screen.getByRole("status")).toHaveTextContent(/recarregue a página/i);
  });
});
