import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ThreeJSViewer from "./ThreeJSViewer.jsx";
import { disposeSceneResources } from "./threeSceneResources.js";

describe("ThreeJSViewer", () => {
  it("explains the real-time 3D viewer and exposes camera controls", () => {
    render(<ThreeJSViewer />);
    expect(screen.getByRole("heading", { name: /a model you can actually explore/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/camera distance/i)).toBeInTheDocument();
    expect(screen.getByText(/Three.js · WebGL/i)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /reset view/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /interactive 3d scene/i })).toBeInTheDocument();
  });

  it("keeps the camera distance control synchronized with user input", () => {
    render(<ThreeJSViewer />);
    const zoomControl = screen.getByRole("slider", { name: /camera distance/i });
    expect(zoomControl).toHaveValue("5.2");
    fireEvent.change(zoomControl, { target: { value: "6.4" } });
    expect(zoomControl).toHaveValue("6.4");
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

  it("supports keyboard zoom and restores the default camera with Home", () => {
    render(<ThreeJSViewer />);
    const stage = screen.getByRole("region", { name: /interactive 3d scene/i });
    const zoomControl = screen.getByRole("slider", { name: /camera distance/i });

    fireEvent.keyDown(stage, { key: "+" });
    expect(zoomControl).toHaveValue("4.9");

    fireEvent.keyDown(stage, { key: "Home" });
    expect(zoomControl).toHaveValue("5.2");
  });
});
