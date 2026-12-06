import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import LazyThreeJSViewer from "./LazyThreeJSViewer.jsx";

const { viewerMock } = vi.hoisted(() => ({ viewerMock: vi.fn() }));

vi.mock("./ThreeJSViewer.jsx", () => ({
  default: (props) => {
    viewerMock(props);
    return <div data-testid="loaded-three-viewer">Viewer carregado</div>;
  },
}));

describe("LazyThreeJSViewer", () => {
  let observerInstances;

  beforeEach(() => {
    observerInstances = [];
    viewerMock.mockClear();
    class MockIntersectionObserver {
      constructor(callback, options) {
        this.callback = callback;
        this.options = options;
        this.observe = vi.fn((target) => { this.target = target; });
        this.disconnect = vi.fn();
        observerInstances.push(this);
      }
    }
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  });

  it("waits until the section approaches the viewport before importing the viewer", async () => {
    render(<LazyThreeJSViewer modelUrl="/assets/cubo.glb" />);
    expect(screen.getByText("Visualizador 3D sob demanda")).toBeInTheDocument();
    expect(screen.queryByTestId("loaded-three-viewer")).not.toBeInTheDocument();
    expect(observerInstances).toHaveLength(1);
    expect(observerInstances[0].options).toEqual({ rootMargin: "600px 0px", threshold: 0 });

    act(() => {
      observerInstances[0].callback([{ isIntersecting: true, target: observerInstances[0].target }]);
    });

    expect(await screen.findByTestId("loaded-three-viewer")).toBeInTheDocument();
    expect(viewerMock).toHaveBeenCalledWith(expect.objectContaining({ modelUrl: "/assets/cubo.glb" }));
    expect(observerInstances[0].disconnect).toHaveBeenCalledOnce();
  });

  it("disconnects its observer when unmounted before becoming visible", () => {
    const { unmount } = render(<LazyThreeJSViewer />);
    const observer = observerInstances[0];
    unmount();
    expect(observer.disconnect).toHaveBeenCalledOnce();
  });

  it("loads immediately when IntersectionObserver is unavailable", async () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    render(<LazyThreeJSViewer modelUrl="/assets/cubo.glb" />);
    expect(await screen.findByTestId("loaded-three-viewer")).toBeInTheDocument();
  });
});
