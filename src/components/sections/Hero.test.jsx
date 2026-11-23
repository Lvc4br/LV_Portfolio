import { render, screen } from "@testing-library/react";
import Hero from "./Hero.jsx";

describe("home hero", () => {
  it("communicates the portfolio's three core disciplines", () => {
    render(<Hero />);

    expect(screen.getByRole("heading", { name: /3d × code/i })).toBeInTheDocument();
    expect(screen.getByText("3D & visualization")).toBeInTheDocument();
    expect(screen.getByText("Front-end & UX")).toBeInTheDocument();
    expect(screen.getByText("Automation & code")).toBeInTheDocument();
  });

  it("provides clear paths to work, resume and LinkedIn", () => {
    render(<Hero />);

    expect(screen.getByRole("link", { name: /explore selected work/i })).toHaveAttribute("href", "#work");
    expect(screen.getByRole("link", { name: /resume/i })).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: /linkedin/i })).toHaveAttribute(
      "href",
      "https://www.linkedin.com/in/luca-toniolo/"
    );
  });

  it("labels the section for assistive technology", () => {
    render(<Hero />);

    expect(screen.getByRole("region", { name: /3d × code/i })).toBeInTheDocument();
  });
});
