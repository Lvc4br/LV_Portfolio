import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Highlights from "./Highlights.jsx";

describe("selected work section", () => {
  it("routes the Software & Engenharia collection to the published code index", () => {
    render(<MemoryRouter><Highlights /></MemoryRouter>);
    expect(screen.getByRole("link", { name: /software & engenharia/i })).toHaveAttribute("href", "/work/code");
  });

  it("shows a visible button-style link to the complete project catalogue", () => {
    render(<MemoryRouter><Highlights /></MemoryRouter>);
    const link = screen.getByRole("link", { name: /ver todos os projetos/i });

    expect(link).toHaveAttribute("href", "/work");
    expect(link).toHaveClass("selected-work__all");
  });
});
