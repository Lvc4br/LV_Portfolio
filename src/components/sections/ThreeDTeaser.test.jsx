import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ThreeDTeaser from "./ThreeDTeaser.jsx";

const { viewerProps } = vi.hoisted(() => ({ viewerProps: vi.fn() }));

vi.mock("./ThreeJSViewer.jsx", () => ({
  default: (props) => {
    viewerProps(props);
    return <div data-testid="home-3d-viewer" />;
  },
}));

describe("ThreeDTeaser", () => {
  it("places the test GLB viewer on Home in inactive, compact mode", () => {
    render(
      <MemoryRouter>
        <ThreeDTeaser />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("home-3d-viewer")).toBeInTheDocument();
    expect(viewerProps).toHaveBeenCalledWith({
      modelUrl: "/assets/cubo.glb",
      modelTitle: "Cubo de teste",
      compact: true,
    });
  });
});
