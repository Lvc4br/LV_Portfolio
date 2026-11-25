# LV Portfolio — Figma Design Brief & UI System

> Status: handoff specification. This document is the source brief for the Figma file and the subsequent React implementation. It is not a claim that the Figma frames have already been drawn.

## Product objective

Position Luca Toniolo as a multidisciplinary digital creator working across 3D visualization, front-end engineering, programming, and design thinking. The portfolio must feel like a crafted digital product—not a generic developer template—and make it immediately easy to understand the work, inspect real projects, and contact the creator.

Primary conversion: open a relevant project or contact Luca.
Secondary conversion: inspect code/3D capability and open the résumé or LinkedIn.

## Art direction

- Editorial, high-contrast, precise, restrained and technical.
- Preserve the existing black / off-black foundation and signature crimson red.
- Use oversized typography, generous negative space, thin dividers, measured grid structure, and purposeful motion.
- 3D visuals are supporting proof of craft, not decoration that competes with project work.
- Avoid generic glassmorphism, excessive gradients, random floating cards, over-rounded UI, and stock-template layouts.
- Project imagery must be large and legible; each project should have a clear title, discipline, concise context, and a direct case-study path.

## Existing visual foundation (from the current code)

| Token | Current value | Intended use |
|---|---|---|
| Background | `#0b090a` | Main canvas |
| Surface | `#161a1d` | Cards and elevated sections |
| Text | `#f3f3f0` | Primary text |
| Muted | `#9a9a96` | Secondary text |
| Accent | `#d71932` | Primary action, emphasis, active states |
| Accent gradient | `#660708 → #a4161a → #ba181b → #e5383b` | Rare, intentional emphasis |
| Display / UI font | Manrope | Headlines and interface |
| Technical font | DM Mono | Metadata, labels, code, technical details |
| Content max width | `1240px` | Desktop content container |

The existing code has a light theme toggle. The Figma system must define a complete light palette with semantic roles and tested contrast; do not simply invert colors. Preserve semantic token names across both themes.

## Layout foundations

### Desktop
- Reference frame: 1440 × 1000.
- 12-column grid; 80 px outer margin at 1440, 24 px gutters.
- Content max width: 1240 px.
- Navigation height: 72 px, fixed, translucent only where it preserves contrast.
- Section vertical rhythm: 112–136 px; reduce only when content density justifies it.
- Use a 4 px base spacing scale (4, 8, 12, 16, 24, 32, 48, 64, 80, 96, 120).

### Mobile
- Reference frame: 390 × 844.
- 4-column grid; 20 px side margins, 16 px gutters.
- Navigation remains usable with a clear menu and theme control.
- Stack editorial two-column section headers; avoid tiny metadata and horizontally clipped project cards.
- Touch targets should be at least 44 × 44 px.
- Motion must respect reduced-motion preference.

## Typography scale

Use Manrope for display, headings, body, and UI; DM Mono for labels and technical metadata.

- Display XL: clamp equivalent 72–190 px desktop; responsive down to 54–76 px mobile.
- H1: 64–96 px desktop; 42–56 px mobile.
- H2: 40–76 px desktop; 34–44 px mobile.
- H3: 24–32 px.
- Body lead: 18–25 px, line-height 1.45–1.6.
- Body: 16–18 px, line-height 1.6–1.75.
- Metadata: 10–12 px DM Mono, uppercase, letter spacing 0.08–0.12em.
- Keep line lengths controlled; avoid long full-width paragraphs.

## Component system

Create Figma components with Auto Layout, semantic variants, and documented states:

1. Navigation: desktop links, active link, theme toggle, mobile menu (closed/open).
2. Buttons: primary, secondary, text/link; default, hover, focus, pressed, disabled.
3. Eyebrow / section label: numbered and unnumbered.
4. Project card: image-led, placeholder, hover/focus, featured and compact variants.
5. Project metadata: discipline, year/status, technology tags.
6. Section header: side label + title/copy desktop; stacked mobile.
7. Theme tokens: dark and light semantic variables.
8. Gallery controls: previous/next, pagination, keyboard focus, touch guidance.
9. Code playground: editor, run/reset controls, preview, error/empty state.
10. 3D stage: loading, ready, interaction hint, fallback, error; accessible control panel.
11. Footer and contact CTA.
12. Form fields and social links if present in the existing contact implementation.

## Required Figma pages and frames

### 00 — Cover
- Project title, author, short positioning statement, version/date, links to live portfolio and GitHub PR.

### 01 — Foundations
- Brand principles and art direction.
- Color variables with dark/light modes.
- Typography specimens and hierarchy.
- Grid, spacing, radius, border, elevation and motion tokens.
- Accessibility notes and contrast pairs.

### 02 — Components
- All components above, with variants and interaction states.
- Use Auto Layout and component properties; avoid detached duplicate elements.

### 03 — Desktop experience
Create full-page frames (1440 px wide) for:
- Home: navigation, hero, selected work, 3D/technical proof, skills, about, contact, footer.
- Work index: clear discipline filters or groupings, featured projects, project grid.
- Project detail: project summary, role, context, process, visuals, technical decisions, outcome, next/previous project.
- 3D work index and detail.
- Programming index with playground and project grid.
- About/contact if they are separate routes in the app.

### 04 — Mobile experience
Create matching 390 px frames for the same routes. Include open navigation, stacked cards, gallery controls, and playground fallback behavior.

### 05 — Prototype
Connect navigation, theme toggle, project cards, gallery controls, mobile menu, playground actions (visual prototype only), and contact CTA. Include a reduced-motion note.

## Page-specific UX requirements

### Home
- First viewport must answer: who is this, what does Luca do, and where can I see proof?
- Hero should prioritize the 3D × code positioning and a single dominant action to explore work. Resume and LinkedIn are secondary.
- Show a curated selection, not the entire project archive.
- Distinguish 3D and code pathways without splitting the identity into unrelated portfolios.
- Make contact discoverable without forcing a long scroll.

### Work index
- Explain the work taxonomy and project status.
- Completed work should be visually distinct from ongoing, conceptual, academic, and archived work.
- Filters must have clear selected states and remain usable on mobile.
- Cards need real project imagery where available, consistent aspect ratios, and useful labels.

### Project detail
- Lead with project name, discipline, status, role, and a strong visual.
- Use a repeatable case-study structure: challenge → approach → implementation → result/reflection.
- Gallery must support keyboard and touch, with visible controls and focus indicators.
- Never invent metrics, outcomes, client claims, or project scope.

### Programming
- The playground is a supporting demonstration; do not let it dominate the project list.
- Explain what the visitor can safely run and provide reset behavior.
- Keep preview readable on small screens and provide a non-interactive fallback.

### 3D
- Prioritize the actual renders and breakdowns.
- A real-time viewer needs loading, unsupported-device, reduced-motion, and error states.
- Do not imply CSS 3D is a Three.js model viewer.

## Interaction and accessibility

- Keyboard access for every interactive element; visible focus ring.
- Minimum WCAG AA contrast for normal text and controls.
- Do not encode status using color alone.
- Respect `prefers-reduced-motion`; no essential information may depend on animation.
- Provide labels/instructions for drag interactions and equivalent buttons/keyboard controls.
- Use semantic heading order and descriptive image alt text.
- Mobile controls: 44 px minimum target; no hover-only affordances.

## Handoff to implementation

1. Approve foundations and page architecture before polishing individual cards.
2. Build reusable React components from Figma components; map Figma variables to CSS custom properties.
3. Keep semantic tokens (e.g. `--color-bg`, `--color-surface`, `--color-text`, `--color-muted`, `--color-accent`) consistent between Figma and code.
4. Implement desktop and mobile from the same component system, not separate duplicated layouts.
5. Validate actual routes and content against the design; preserve existing project data and links.
6. Capture screenshots at 1440, 1024, 768, 390, and 360 px; resolve overflow and hierarchy issues.
7. Only mark the redesign complete after visual QA, accessibility checks, and production build.

## Current implementation gaps to track

- The current interactive cube is CSS 3D, not Three.js.
- The current global stylesheet contains legacy one-off rules and hard-coded dark surfaces; migrate to semantic tokens carefully.
- The theme toggle exists, but every page/component must be checked in both themes.
- The Figma file has been created but the Figma MCP Starter plan call limit prevented frame/component authoring. This document is the design handoff until the Figma file can be populated.
