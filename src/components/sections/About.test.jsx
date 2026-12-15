import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import About from "./About.jsx";

describe("About section", () => {
  it("presents the three established disciplines in a responsive bento structure", () => {
    render(<About />);
    expect(screen.getByRole("heading", { name: /desenvolvimento de sistemas, tecnologia criativa e produção 3d/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Computação gráfica e estudos de Technical Art" })).toBeInTheDocument();
    expect(screen.getByText(/geometria procedural, com inspeção e apresentação interativa de modelos em Three\.js/i)).toBeInTheDocument();
    expect(screen.queryByText(/otimização de assets/i)).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Desenvolvimento de sistemas" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Automação e inteligência artificial" })).toBeInTheDocument();
    expect(document.querySelectorAll(".about-grid .about-card")).toHaveLength(3);
  });
});
