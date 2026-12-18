import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import ThreeJSViewer from "./ThreeJSViewer.jsx";
import { disposeSceneResources } from "./threeSceneResources.js";

const { createThreeScene } = vi.hoisted(() => ({
  createThreeScene: vi.fn(),
}));

vi.mock("./threeViewerEngine.js", () => ({ createThreeScene }));

async function activateViewer() {
  const button = await screen.findByRole("button", { name: /ativar visualizador 3d/i });
  await act(async () => {
    fireEvent.click(button);
    await Promise.resolve();
  });
}

function createSceneResult() {
  return {
    root: { traverse: vi.fn() },
    controls: {
      minDistance: 1.5,
      maxDistance: 18,
      getDistance: () => 5,
      reset: vi.fn(),
      update: vi.fn(),
    },
    camera: { position: { clone: () => ({ sub: () => ({ normalize: () => ({}) }) }) } },
    THREE: { MathUtils: { clamp: (value, min, max) => Math.min(max, Math.max(min, value)) } },
    grid: { visible: true },
    lights: [{ intensity: 1.9 }, { intensity: 2.8 }, { intensity: 1.2 }],
    stats: { meshes: 2, vertices: 120, triangles: 40, materials: 1, dimensions: "2 × 1 × 1" },
    inspection: {
      nodeCount: 3,
      hierarchy: [
        { name: "Scene", type: "Scene", depth: 0, visible: true, isMesh: false },
        { name: "Body", type: "Mesh", depth: 1, visible: true, isMesh: true },
      ],
      hierarchyTruncated: true,
      meshes: [{ name: "Body", geometry: "BufferGeometry", vertices: 120, triangles: 40, materials: ["Paint"] }],
      materials: [{ name: "Paint", type: "MeshPhysicalMaterial", metalness: 0.7, roughness: 0.25, opacity: 1, transparent: false, color: "#aabbcc" }],
      textures: [{ name: "Base color", slot: "map", format: null, width: 1024, height: 512 }],
    },
    animations: [],
    render: vi.fn(),
    destroy: vi.fn(),
  };
}

describe("ThreeJSViewer", () => {
  beforeEach(() => {
    createThreeScene.mockReset();
    createThreeScene.mockResolvedValue(createSceneResult());
  });

  it("keeps the viewer opaque and inactive until the visitor explicitly activates it", async () => {
    render(<ThreeJSViewer modelUrl="/models/demo.glb" modelTitle="Demo asset" />);
    expect(screen.getByTestId("threejs-locked-preview")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /ativar visualizador 3d/i })).toBeInTheDocument();
    expect(createThreeScene).not.toHaveBeenCalled();
    await activateViewer();
    await waitFor(() => expect(createThreeScene).toHaveBeenCalledOnce());
  });
  it("loads the requested GLB and exposes the interactive viewer controls", async () => {
    render(<ThreeJSViewer modelUrl="/models/demo.glb" />);
    await activateViewer();

    expect(screen.getByRole("region", { name: /cena 3d interativa/i })).toBeInTheDocument();
    await waitFor(() => expect(screen.getByText("Modelo interativo · Modelo 3D")).toBeInTheDocument());
    expect(createThreeScene).toHaveBeenCalledWith(
      expect.any(HTMLElement),
      "/models/demo.glb",
      expect.any(Function),
    );
    expect(screen.getByRole("button", { name: "Wireframe" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Grade" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reenquadrar" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tela cheia" })).toBeInTheDocument();
  });


  it("shows scene hierarchy, PBR material values and texture metadata", async () => {
    createThreeScene.mockResolvedValueOnce(createSceneResult());
    render(<ThreeJSViewer modelUrl="/models/inspected.glb" modelTitle="Inspected asset" compact />);
    await activateViewer();
    await screen.findByText("Modelo interativo · Inspected asset");

    expect(screen.getByText("Hierarquia da cena")).toBeInTheDocument();
    expect(screen.getByText("Body")).toBeInTheDocument();
    expect(screen.getByText("Materiais PBR")).toBeInTheDocument();
    expect(screen.getByText(/Metalness: 0.70 · Roughness: 0.25/)).toBeInTheDocument();
    expect(screen.getByText("Texturas")).toBeInTheDocument();
    expect(screen.getByText("1024 × 512 px")).toBeInTheDocument();
    expect(screen.getByText(/primeiros 100 nós/i)).toBeInTheDocument();
  });

  it("exposes keyboard instructions and labels the focused canvas with the model identity", async () => {
    const scene = createSceneResult();
    const canvas = document.createElement("canvas");
    scene.renderer = { domElement: canvas };
    createThreeScene.mockResolvedValueOnce(scene);

    render(<ThreeJSViewer modelUrl="/models/demo.glb" modelTitle="Console Playdate" />);
    await activateViewer();

    await waitFor(() => expect(canvas).toHaveAttribute("aria-label", expect.stringContaining("Console Playdate")));
    expect(canvas).toHaveAttribute("aria-describedby");
    expect(canvas).toHaveAttribute("tabindex", "0");
    expect(screen.getByText(/Teclado: foco no modelo/i)).toBeInTheDocument();
    expect(canvas.getAttribute("aria-describedby")).toBe(screen.getByText(/Teclado: foco no modelo/i).id);
  });

  it("notifies the parent when the GLB engine is ready", async () => {
    const scene = createSceneResult();
    const onReady = vi.fn();
    createThreeScene.mockResolvedValueOnce(scene);

    render(<ThreeJSViewer modelUrl="/assets/cubo.glb" onReady={onReady} />);
    await activateViewer();

    await waitFor(() => expect(onReady).toHaveBeenCalledWith(scene));
    expect(onReady).toHaveBeenCalledOnce();
  });

  it("locks page scrolling only while the viewer is fullscreen", async () => {
    let fullscreenElement = null;
    const originalFullscreenDescriptor = Object.getOwnPropertyDescriptor(document, "fullscreenElement");
    const originalExitFullscreen = document.exitFullscreen;
    Object.defineProperty(document, "fullscreenElement", {
      configurable: true,
      get: () => fullscreenElement,
    });

    let unmount;
    try {
      ({ unmount } = render(<ThreeJSViewer modelUrl="/models/demo.glb" />));
      await activateViewer();
      await waitFor(() => expect(screen.getByRole("button", { name: "Tela cheia" })).toBeInTheDocument());

      const layout = screen.getByRole("region", { name: /cena 3d interativa/i }).parentElement;
      layout.requestFullscreen = vi.fn(async () => {
        fullscreenElement = layout;
        document.dispatchEvent(new Event("fullscreenchange"));
      });
      document.exitFullscreen = vi.fn(async () => {
        fullscreenElement = null;
        document.dispatchEvent(new Event("fullscreenchange"));
      });

      fireEvent.click(screen.getByRole("button", { name: "Tela cheia" }));
      await waitFor(() => expect(document.body).toHaveClass("is-3d-fullscreen"));
      expect(layout.requestFullscreen).toHaveBeenCalledOnce();

      fireEvent.click(screen.getByRole("button", { name: "Sair da tela cheia" }));
      await waitFor(() => expect(document.body).not.toHaveClass("is-3d-fullscreen"));
    } finally {
      unmount?.();
      if (originalFullscreenDescriptor) {
        Object.defineProperty(document, "fullscreenElement", originalFullscreenDescriptor);
      } else {
        delete document.fullscreenElement;
      }
      if (originalExitFullscreen) {
        document.exitFullscreen = originalExitFullscreen;
      } else {
        delete document.exitFullscreen;
      }
      document.body.classList.remove("is-3d-fullscreen");
    }
  });

  it("identifies the selected interactive model in its accessible region and controls", async () => {
    createThreeScene.mockResolvedValueOnce(createSceneResult());
    render(<ThreeJSViewer modelUrl="/models/demo.glb" modelTitle="Console Playdate" />);
    await activateViewer();
    expect(await screen.findByRole("region", { name: "Cena 3D interativa: Console Playdate" })).toBeInTheDocument();
    expect(screen.getByText("Modelo interativo · Console Playdate")).toBeInTheDocument();
  });

  it("destroys the initialized scene when the viewer unmounts", async () => {
    const scene = createSceneResult();
    createThreeScene.mockResolvedValueOnce(scene);

    const { unmount } = render(<ThreeJSViewer modelUrl="/models/demo.glb" />);
    await activateViewer();
    await waitFor(() => expect(screen.getByText("Modelo interativo · Modelo 3D")).toBeInTheDocument());

    unmount();

    expect(scene.destroy).toHaveBeenCalledOnce();
  });

  it("destroys the previous scene when the requested GLB changes", async () => {
    const firstScene = createSceneResult();
    const secondScene = createSceneResult();
    createThreeScene
      .mockResolvedValueOnce(firstScene)
      .mockResolvedValueOnce(secondScene);

    const { rerender, unmount } = render(<ThreeJSViewer modelUrl="/models/first.glb" />);
    await activateViewer();
    await waitFor(() => expect(createThreeScene).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(screen.getByText("Modelo interativo · Modelo 3D")).toBeInTheDocument());

    rerender(<ThreeJSViewer modelUrl="/models/second.glb" />);

    await waitFor(() => expect(createThreeScene).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(firstScene.destroy).toHaveBeenCalledOnce());
    await waitFor(() => expect(screen.getByRole("button", { name: "Wireframe" })).toBeInTheDocument());

    unmount();
    expect(secondScene.destroy).toHaveBeenCalledOnce();
  });

  it("destroys a scene that finishes initializing after the viewer unmounts", async () => {
    let resolveScene;
    createThreeScene.mockReturnValueOnce(new Promise((resolve) => { resolveScene = resolve; }));

    const { unmount } = render(<ThreeJSViewer modelUrl="/models/slow.glb" />);
    await activateViewer();
    unmount();

    const lateScene = createSceneResult();
    await act(async () => {
      resolveScene(lateScene);
    });

    expect(lateScene.destroy).toHaveBeenCalledOnce();
  });


  it("runs an opt-in benchmark and labels measured values with their methodology", async () => {
    const scene = createSceneResult();
    scene.runBenchmark = vi.fn().mockResolvedValue({
      cancelled: false,
      fps: 59.8,
      averageFrameSubmissionMs: 1.42,
      drawCalls: 8,
      triangles: 2400,
      geometries: 3,
      textures: 2,
      programs: 4,
      elapsedMs: 2000,
    });
    createThreeScene.mockResolvedValueOnce(scene);
    render(<ThreeJSViewer modelUrl="/models/performance.glb" compact />);
    await activateViewer();
    await screen.findByRole("button", { name: /medir desempenho/i });

    fireEvent.click(screen.getByRole("button", { name: /medir desempenho/i }));
    expect(await screen.findByText("59.8")).toBeInTheDocument();
    expect(screen.getByText("1.42 ms")).toBeInTheDocument();
    expect(screen.getByText("Draw calls")).toBeInTheDocument();
    expect(scene.runBenchmark).toHaveBeenCalledWith(2000);
    expect(screen.getByText(/não uma medição isolada de GPU/i)).toBeInTheDocument();
  });

  it("shows a recoverable error when the 3D engine cannot initialize", async () => {
    createThreeScene.mockRejectedValueOnce(new Error("WebGL indisponível."));

    render(<ThreeJSViewer modelUrl="/models/broken.glb" />);
    await activateViewer();

    expect(await screen.findByText(/Falha ao iniciar 3D: WebGL indisponível/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Tentar novamente" })).toBeInTheDocument();
  });

  it("disposes geometries, materials, and shared textures when a scene is released", () => {
    const texture = { isTexture: true, dispose: vi.fn() };
    const geometryDispose = vi.fn();
    const firstMaterialDispose = vi.fn();
    const secondMaterialDispose = vi.fn();
    const scene = {
      traverse(callback) {
        callback({
          geometry: { dispose: geometryDispose },
          material: [
            { map: texture, roughness: 0.4, dispose: firstMaterialDispose },
            { normalMap: texture, dispose: secondMaterialDispose },
          ],
        });
      },
    };

    disposeSceneResources(scene);

    expect(geometryDispose).toHaveBeenCalledOnce();
    expect(texture.dispose).toHaveBeenCalledOnce();
    expect(firstMaterialDispose).toHaveBeenCalledOnce();
    expect(secondMaterialDispose).toHaveBeenCalledOnce();
  });

  it("starts a procedural cube demo without requesting a GLB file", async () => {
    createThreeScene.mockResolvedValueOnce(createSceneResult());
    render(<ThreeJSViewer modelTitle="Cubo de teste" />);

    expect(screen.getByText("Cubo de teste")).toBeInTheDocument();
    await activateViewer();
    await waitFor(() => expect(createThreeScene).toHaveBeenCalledOnce());
    expect(createThreeScene.mock.calls[0][1]).toBeNull();
  });
});
