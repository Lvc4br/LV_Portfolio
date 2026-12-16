import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import Hero from "./Hero.jsx";
import tracker from "../../lib/analytics.js";

describe("editorial home hero", () => {
  it("presents the approved art and engineering statement", () => {
    render(<MemoryRouter><Hero /></MemoryRouter>);
    expect(screen.getByRole("region", { name: /i build digital experiences through art & engineering/i })).toBeInTheDocument();
    expect(screen.getByText(/3d & visual creation/i)).toBeInTheDocument();
    expect(screen.getByText("Technical Art")).toBeInTheDocument();
    expect(screen.getByText("Software development")).toBeInTheDocument();
  });

  it("shows the approved four-study carousel with selectable active states", () => {
    const { container } = render(<MemoryRouter><Hero /></MemoryRouter>);
    expect(container.querySelector(".atelier-hero__background-slide img")).toBeInTheDocument();
    expect(screen.getByText("SELECTED STUDY / 01")).toBeInTheDocument();
    const controls = screen.getAllByRole("button", { name: /planetary scene|atem mini pro|laser interaction study|playdate console/i });
    expect(controls).toHaveLength(4);
    expect(controls[0]).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(controls[2]);
    expect(screen.getByText("SELECTED STUDY / 03")).toBeInTheDocument();
    expect(controls[2]).toHaveAttribute("aria-pressed", "true");
    expect(container.querySelector(".atelier-hero__background-controls")).toBeInTheDocument();
  });

  it("provides routes to selected work and the about page", () => {
    render(<MemoryRouter><Hero /></MemoryRouter>);
    expect(screen.getByRole("link", { name: /explore selected work/i })).toHaveAttribute("href", "/work");
    expect(screen.getByRole("link", { name: /about the practice/i })).toHaveAttribute("href", "/about");
  });

  it("tracks the verified LinkedIn destination", () => {
    const track = vi.spyOn(tracker, "track");
    render(<MemoryRouter><Hero /></MemoryRouter>);
    const link = screen.getByRole("link", { name: /linkedin/i });
    expect(link).toHaveAttribute("href", "https://www.linkedin.com/in/luca-toniolo/");
    expect(link).toHaveAttribute("target", "_blank");
    fireEvent.click(link);
    expect(track).toHaveBeenCalledWith("linkedin_click");
  });
});
