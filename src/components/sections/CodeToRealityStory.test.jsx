import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import CodeToRealityStory from "./CodeToRealityStory.jsx";

const mocks = vi.hoisted(() => ({
  conditions: { motion: true, reduced: false, desktop: true },
  engine: null,
  timeline: vi.fn(),
  refresh: vi.fn(),
  revert: vi.fn(),
  to: vi.fn(),
}));

vi.mock("./LazyThreeJSViewer.jsx", async () => {
  const React = await import("react");
  const MockLazyViewer = ({ onReady }) => {
    React.useEffect(() => {
      if (mocks.engine) onReady(mocks.engine);
    }, [onReady]);
    return <div data-testid="model-viewer">GLB viewer</div>;
  };
  return { default: MockLazyViewer };
});

vi.mock("../../lib/motion.js", async () => {
  const React = await import("react");
  return {
    createMotionMedia: (_scope, config) => {
      if (mocks.conditions.motion) config.motion?.({ conditions: mocks.conditions });
      if (mocks.conditions.reduced) config.reduced?.({ conditions: mocks.conditions });
      return { revert: mocks.revert };
    },
    gsap: {
      timeline: mocks.timeline.mockImplementation(() => ({ to: mocks.to.mockReturnThis() })),
    },
    ScrollTrigger: { refresh: mocks.refresh },
    useGSAP: (callback, options) => {
      const callbackRef = React.useRef(callback);
      callbackRef.current = callback;
      const dependency = options?.dependencies?.[0];
      React.useEffect(() => callbackRef.current(), [dependency]);
    },
  };
});

function makeEngine() {
  const rotation = { x: 0, y: 0, z: 0, clone: () => ({ x: 0, y: 0, z: 0 }), copy: vi.fn() };
  const position = {
    x: 4, y: 3, z: 5,
    clone: () => ({ x: 4, y: 3, z: 5, copy: vi.fn() }),
    copy: vi.fn(),
  };
  return {
    controls: { enabled: true, update: vi.fn() },
    root: { rotation },
    camera: { position },
    render: vi.fn(),
  };
}

describe("CodeToRealityStory", () => {
  beforeEach(() => {
    mocks.conditions = { motion: true, reduced: false, desktop: true };
    mocks.engine = makeEngine();
    mocks.timeline.mockClear();
    mocks.to.mockClear();
    mocks.refresh.mockClear();
    mocks.revert.mockClear();
  });

  afterEach(() => cleanup());

  it("pins the story on desktop and temporarily gives camera control to the scroll sequence", async () => {
    const engine = mocks.engine;
    render(<CodeToRealityStory modelUrl="/assets/cubo.glb" />);

    expect(await screen.findByTestId("model-viewer")).toBeInTheDocument();
    expect(mocks.timeline).toHaveBeenCalled();
    const config = mocks.timeline.mock.calls.at(-1)[0];
    expect(config.scrollTrigger).toMatchObject({ pin: true, scrub: 0.8, end: "+=1400" });
    expect(config.scrollTrigger.onEnter).toBeTypeOf("function");
    config.scrollTrigger.onEnter();
    expect(engine.controls.enabled).toBe(false);
    config.scrollTrigger.onLeave();
    expect(engine.controls.enabled).toBe(true);
    expect(mocks.refresh).toHaveBeenCalled();
  });

  it("does not pin or animate on narrow screens", async () => {
    mocks.conditions.desktop = false;
    render(<CodeToRealityStory modelUrl="/assets/cubo.glb" />);
    expect(await screen.findByTestId("model-viewer")).toBeInTheDocument();
    expect(mocks.timeline).not.toHaveBeenCalled();
  });

  it("does not pin when reduced motion is preferred", async () => {
    mocks.conditions.motion = false;
    mocks.conditions.reduced = true;
    render(<CodeToRealityStory modelUrl="/assets/cubo.glb" />);
    expect(await screen.findByTestId("model-viewer")).toBeInTheDocument();
    expect(mocks.timeline).not.toHaveBeenCalled();
  });

  it("keeps the story static if the viewer never becomes ready", () => {
    mocks.engine = null;
    render(<CodeToRealityStory modelUrl="/assets/cubo.glb" />);
    expect(screen.getByRole("heading", { name: "Do Código à Realidade." })).toBeInTheDocument();
    expect(mocks.timeline).not.toHaveBeenCalled();
  });
});
