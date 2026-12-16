import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Footer from "./Footer.jsx";

describe("editorial footer", () => {
  it("renders the approved start-a-conversation call to action", () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);
    expect(screen.getByText("06 / START A CONVERSATION")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Have an idea worth building?" })).toBeInTheDocument();
    expect(screen.getByText(/opportunities, collaborations/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /get in touch/i })).toHaveAttribute("href", "/contact");
  });

  it("shows the portfolio identity, copyright and approved social destinations", () => {
    render(<MemoryRouter><Footer /></MemoryRouter>);
    expect(screen.getByRole("link", { name: "LV Digital Works, início" })).toHaveAttribute("href", "/");
    expect(screen.getByText(/INDEPENDENT DIGITAL PRACTICE/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /GITHUB/ })).toHaveAttribute("href", "https://github.com/Lvc4br");
    expect(screen.getByRole("link", { name: /LINKEDIN/ })).toHaveAttribute("href", "https://www.linkedin.com/in/luca-toniolo/");
    expect(screen.getByRole("link", { name: /BEHANCE/ })).toHaveAttribute("href", "https://www.behance.net/Toniolo_Luca");
  });
});
