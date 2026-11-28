import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ThreeJSViewer from "./ThreeJSViewer.jsx";
import { disposeSceneResources } from "./threeSceneResources.js";

describe("ThreeJSViewer", () => {
  it("shows the interactive 3D showcase even when no model asset is supplied", () => {
    render(<ThreeJSViewer />);
    expect(screen.getByRole("heading", { name: /explore o modelo/i })).toBeInTheDocument();
    expect(screen.getByRole("region", { name: /cena 3d interativa/i })).toBeInTheDocument();
    expect(screen.getByText(/carregando modelo interativo/i)).toBeInTheDocument();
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
});
