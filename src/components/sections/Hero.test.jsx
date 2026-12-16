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

  it("uses a single editorial artwork instead of the former rotating carousel", () => {
    const { container } = render(<MemoryRouter><Hero /></MemoryRouter>);
    expect(container.querySelector(".atelier-hero__image-wrap img")).toBeInTheDocument();
    expect(container.querySelectorAll(".hero__slide")).toHaveLength(0);
    expect(screen.getByText("SELECTED STUDY / 01")).toBeInTheDocument();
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
