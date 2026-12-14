import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import Highlights from "./Highlights.jsx";

describe("home project highlights", () => {
  it("represents software and 3D work without implying unfinished systems are complete", () => {
    render(<MemoryRouter><Highlights /></MemoryRouter>);

    expect(screen.getByRole("heading", { name: /software e computação gráfica/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /engineering platform/i })).toHaveAttribute(
      "href",
      "/work/code/engineering-platform"
    );
    expect(screen.getByRole("link", { name: /sistema financeiro inteligente/i })).toHaveAttribute(
      "href",
      "/work/code/sfi"
    );
    expect(screen.getByRole("link", { name: /atem mini pro/i })).toHaveAttribute(
      "href",
      "/work/3d/atem-mini-pro"
    );
    expect(screen.getByRole("link", { name: /cena planetária/i })).toHaveAttribute(
      "href",
      "/work/3d/planetary-scene"
    );
    expect(screen.getAllByRole("link")).toHaveLength(5);
  });
});
