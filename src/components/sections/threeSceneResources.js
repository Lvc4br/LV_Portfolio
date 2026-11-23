export function disposeSceneResources(scene) {
  const disposedTextures = new Set();

  scene?.traverse((item) => {
    item.geometry?.dispose?.();

    const materials = Array.isArray(item.material)
      ? item.material
      : item.material
        ? [item.material]
        : [];

    materials.forEach((material) => {
      Object.values(material).forEach((value) => {
        const textures = Array.isArray(value) ? value : [value];
        textures.forEach((texture) => {
          if (texture?.isTexture && !disposedTextures.has(texture)) {
            disposedTextures.add(texture);
            texture.dispose();
          }
        });
      });

      material.dispose?.();
    });
  });
}
