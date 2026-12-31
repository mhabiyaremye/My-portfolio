# Architecture

## Principles
- Deliver essential portfolio content as semantic static HTML.
- Hydrate React only for interactions that require client-side state or browser APIs.
- Keep portfolio copy and project facts in typed, reviewable source files.
- Keep the 3D scene supplemental: no essential information may exist only in WebGL.
- Preserve native browser scrolling, keyboard navigation and reduced-motion support.
- Prefer a small dependency surface and add packages only for concrete requirements.

## Application boundaries
- `src/pages/`: Astro routes.
- `src/layouts/`: shared document shell and metadata.
- `src/components/`: reusable Astro components and React islands.
- `src/data/`: typed portfolio content and project facts.
- `src/styles/`: design tokens, global styles and responsive foundations.
- `src/lib/`: small framework-independent utilities.

## Rendering strategy
Astro owns the document and semantic sections. A persistent React island owns the WebGL canvas. Three.js / React Three Fiber render the scene; GSAP ScrollTrigger coordinates scene states with semantic page sections. The scene must have a non-WebGL fallback, respect reduced-motion preferences, pause when the page is hidden, and scale its rendering cost for smaller devices.

Normal document scrolling remains in control. No scroll hijacking or scroll locking is permitted. Content must remain readable and navigable when JavaScript or WebGL is unavailable.

## Quality gates
Every pull request must pass Astro diagnostics and a production build. Browser tests will cover responsive layouts, keyboard navigation, navigation links, reduced-motion behaviour, and the 3D fallback once those features exist. Dependencies must be locked and CI must use read-only repository permissions.
