# Portfolio visual prototype

This is a standalone visual direction prototype for the portfolio redesign. It is intentionally kept outside the React application until the layout and content direction are reviewed.

## Run locally

From the repository root:

```bash
npm install
npm run dev
```

Open:

`http://localhost:5173/docs/prototype/index.html`

The prototype references existing project images through relative paths under `src/assets`. Project cards link to the current React routes (`/work/3d` and `/work/code`), so test those interactions while the Vite development server is running.

## What to review

- Desktop: hero hierarchy, balance between text and visual, section rhythm, card density.
- Mobile: navigation fit, hero stacking, project card readability, touch target sizes.
- Content: whether the 3D / code positioning represents the portfolio accurately.
- Interaction: keyboard focus on project cards and navigation to existing work routes.

## Scope and limitations

- This is a static HTML/CSS design prototype, not the production React implementation.
- It does not replace the editable Figma design system and page frames.
- It does not implement the Three.js model viewer.
- Do not merge the prototype into the production UI without visual review and accessibility/performance QA.
