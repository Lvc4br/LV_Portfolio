# Atelier Silver — Asset Library

A document-oriented 3D asset catalog prototype integrated with the portfolio at `/biblioteca-3d`.

## Included files
- `assets/cubo.glb`: glTF 2.0 binary cube, with normals, indices and a metallic material. Centered at the origin and spanning -1 to +1 on each axis.
- `assets/catalog.json`: starter asset documents with flexible metadata, tags, relations, version and file references.
- `assets/schema/catalog.schema.json`: JSON Schema for the portable catalog document shape.
- `src/lib/assetLibrary.js`: IndexedDB persistence and catalog import/export helpers.
- `src/pages/AssetLibrary.jsx`: browser library interface and Three.js viewer integration.

## Current capabilities
- Loads the starter catalog into IndexedDB on first use.
- Imports self-contained `.glb` files and stores the binary Blob with its document in IndexedDB.
- Searches by name, category, format and tags; filters by category.
- Displays the selected document metadata and previews the selected model using the existing on-demand Three.js viewer.
- Downloads an asset, deletes imported local assets, and imports/exports catalog JSON.

## Data model
Each asset is an independent document with a stable ID, name, type, format, category, tags, file reference, version, nested metadata, relations and timestamps. Binary content is stored separately from portable JSON exports. Relations are reference fields, not enforced foreign keys.

## Storage and limitations
- IndexedDB is local to the browser profile/device. There is no account sync, remote API, access control, backup service or multi-user concurrency.
- Catalog JSON exports metadata only. It does not embed GLB binary data; keep original model files separately when moving the library to another device.
- This iteration accepts `.glb` only. A standalone `.gltf` can refer to external buffers and textures, so full package import needs a dedicated dependency resolver or archive workflow.
- If IndexedDB is unavailable, the starter catalog can still be read, but importing and modifying local assets is disabled.
- This is not yet a production database. A future remote document store can be introduced behind the same repository API without changing the document-oriented UI contract.

## Three.js smoke test
Open `/biblioteca-3d`, select **Cubo de teste**, activate the 3D viewer and check that the cube renders, rotates and zooms. The page uses the existing lazy Three.js viewer and loads `/assets/cubo.glb`.
