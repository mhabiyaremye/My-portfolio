# Architecture

## Principles
- Deliver content as static HTML by default.
- Hydrate React only for interactions that require client-side state or browser APIs.
- Keep portfolio copy and project facts in typed, reviewable source files.
- Keep the 3D experience decorative and supplemental: no essential information may exist only in WebGL.
- Preserve normal browser scrolling, keyboard navigation and reduced-motion support.
- Prefer a small dependency surface and add packages only when a concrete requirement exists.

## Planned application boundaries
- `src/pages/`: Astro routes.
- `src/layouts/`: shared document shell and metadata.
- `src/components/`: reusable Astro components and React islands.
- `src/content/`: validated portfolio content.
- `src/styles/`: design tokens, global styles and responsive foundations.
- `src/lib/`: small framework-independent utilities.

## Rendering strategy
Astro owns the document and static sections. A persistent React island will own the WebGL canvas. Three.js / React Three Fiber will render the scene; GSAP ScrollTrigger will coordinate scene states with semantic page sections. The scene must degrade to a static composition when WebGL is unavailable or reduced motion is requested.

## Quality gates
Every pull request must pass Astro diagnostics and a production build. Unit and browser tests will be added when the corresponding application behaviour exists. Dependencies must be locked before the foundation is considered complete.
