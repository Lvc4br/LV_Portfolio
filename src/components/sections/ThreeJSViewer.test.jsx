import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import ThreeJSViewer from "./ThreeJSViewer.jsx";
import { disposeSceneResources } from "./threeSceneResources.js";

describe("ThreeJSViewer", () => {
  it("does not expose the viewer until a model asset is provided", () => {
    const { container } = render(<ThreeJSViewer />);
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole("region", { name: /interactive 3d scene/i })).not.toBeInTheDocument();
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
