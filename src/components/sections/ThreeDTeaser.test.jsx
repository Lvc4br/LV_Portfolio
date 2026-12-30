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
  it("passes the Vite-resolved cube asset URL to the inactive compact viewer", () => {
    render(
      <MemoryRouter>
        <ThreeDTeaser />
      </MemoryRouter>,
    );

    expect(screen.getByTestId("home-3d-viewer")).toBeInTheDocument();
    const props = viewerProps.mock.calls[0][0];
    expect(props.modelUrl).toEqual(expect.any(String));
    expect(props.modelUrl).not.toBe("/assets/cubo.glb");
    expect(props).toMatchObject({
      modelTitle: "Cubo de teste",
      compact: true,
    });
  });
});
