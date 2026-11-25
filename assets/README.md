# Atelier Silver — Asset Library (prototype)

A small document-oriented catalog intended to grow into a non-relational asset library for 3D portfolio assets.

## Current prototype
- `assets/cubo.glb`: compact glTF 2.0 binary cube, with normals, indices and metallic material.
- `catalog.json`: document-style records (flexible metadata, tags, relations, version and file fields).
- `schema/catalog.schema.json`: JSON Schema validation for the catalog shape.

## Test in Three.js
Load the GLB with `GLTFLoader` from Three.js, e.g. `loader.load('/assets/cubo.glb', ...)` or from a local path after hosting it. The cube is centered at the origin and spans -1 to +1 on each axis.

## Library architecture direction
Treat the catalog as a collection of independent asset documents, not a relational table:
- Stable document ID, version and timestamps.
- Flexible nested metadata, tags and relationship references.
- Binary asset files separate from catalog documents.
- Future adapter boundary: local JSON prototype → IndexedDB client-side persistence → optional server/document database.
- IndexedDB is a suitable next browser persistence layer; it is not implemented in this prototype.

## Suggested collections
- assets: asset documents, metadata and file pointer.
- tags: optional tag definitions.
- projects: project references to assets.
- versions: optional version history/change records.

## Important
This is a catalog prototype—not a database engine, not synced, not secured, and not yet connected to the portfolio's viewer.
