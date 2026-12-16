import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import About from "./About.jsx";

describe("home about statement", () => {
  it("introduces the individual practice and links to the editorial About and Contact pages", () => {
    render(<MemoryRouter><About /></MemoryRouter>);
    expect(screen.getByRole("heading", { name: /curious about the image.*precise about the system/i })).toBeInTheDocument();
    expect(screen.getByText(/individual creative technologist/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /more about luca/i })).toHaveAttribute("href", "/about");
    expect(screen.getByRole("link", { name: /start a conversation/i })).toHaveAttribute("href", "/contact");
  });
});
