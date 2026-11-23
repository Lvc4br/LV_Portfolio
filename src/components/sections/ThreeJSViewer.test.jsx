import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ThreeJSViewer from "./ThreeJSViewer.jsx";

describe("ThreeJSViewer", () => {
  it("explains the real-time 3D viewer and exposes camera controls", () => {
    render(<ThreeJSViewer />);
    expect(screen.getByRole("heading", { name: /a model you can actually explore/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/camera distance/i)).toBeInTheDocument();
    expect(screen.getByText(/Three.js · WebGL/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /reset view/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /interactive 3d scene/i })).toBeInTheDocument();
  });
});
