# 3D asset integration guidelines

## Current viewer

The Home page uses `src/components/sections/ThreeJSViewer.jsx`. It renders a procedural Three.js study when no model is supplied and accepts a `modelUrl` prop for glTF assets.

Example:

```jsx
<ThreeJSViewer modelUrl="/models/product-study.glb" />
```

Place production assets in `public/models/` so Vite serves them as static files. Use root-relative URLs for files in `public`.

## Accepted formats

- Prefer binary glTF: `.glb`.
- `.gltf` is supported when every referenced buffer and texture is included and paths remain valid.
- Keep texture files beside the model when they are external.
- Do not commit source scenes such as `.blend` as the viewer asset; export a runtime-ready model.

## Performance targets

- Prefer a compressed, optimized GLB; use Meshopt or Draco only when the loader is configured for the matching decoder.
- Aim for a model below 8 MB where visual quality allows; large hero assets should be reviewed individually.
- Resize textures to the resolution actually needed in the viewer.
- Remove hidden geometry, unused materials, cameras and lights from exports.
- Use physically based materials and provide sensible roughness/metalness values.
- Test on a mid-range Android phone as well as desktop.

## Ownership and attribution

Only add models created by Luca or assets for which redistribution and public portfolio display are explicitly permitted. Record the source, author, license and any required attribution in a project-level note. Do not upload client-confidential or employer-owned assets without written authorization.

## Review checklist

- [ ] Model origin and scale are reasonable.
- [ ] The model is centered and fits the viewer without clipping.
- [ ] Materials and textures load correctly.
- [ ] No missing external dependencies.
- [ ] File size and mobile performance are acceptable.
- [ ] Keyboard and touch interaction remain usable.
- [ ] Fallback text is clear if WebGL or model loading fails.
