# Biblioteca-Blender import workflow

Source archive: [Biblioteca-Blender v1.0.0](https://github.com/Lvc4br/Biblioteca-Blender/releases/tag/v1.0.0) — `3d.7z`.

## Scope
Inspect the project folders beneath the archive's `3d/` directory (for example `3d/coliseu/arquivo.blend`). Do not spend time inspecting `referencias.7z` or `texture.7z` during the first pass.

## Inventory and shortlist
1. Extract `3d.7z` while preserving directory structure.
2. Enumerate each project folder and every `.blend` file; identify primary scene files versus backups/variants.
3. Create a contact sheet of render/preview images where present; otherwise open each primary blend scene and render a quick preview.
4. Rank candidate projects by presentation value, technical complexity, variety, and readiness; select a few hero assets rather than dumping the whole archive into the website.
5. Keep source files unchanged; work on copies.

## Export
- Open the chosen scene in Blender and inspect dependencies, materials, lighting, cameras, geometry and animation.
- Export a browser-ready `.glb` with only the required scene elements, textures and animation.
- Check orientation, scale, origin, materials and animation in a test viewer.
- Optimize file size and textures; record original project folder, Blender version, export settings and any changes.
- Copy validated files into `public/models/`, then configure portfolio project cards/viewer to load the exact GLB.

## Pending binary access
The archive is available as a GitHub Release asset, but binary downloading/extraction is not available through the GitHub connector in this environment. This workflow therefore documents the intended processing without claiming that any .blend files were inspected or exported.
