# Architecture

## Principles
- Deliver essential portfolio content as semantic static HTML.
- Hydrate React only for interactions that require client-side state or browser APIs.
- Keep portfolio copy and project facts in typed, reviewable source files.
- Keep the illustrated journey supplemental: all content and navigation remain semantic HTML.
- Preserve native browser scrolling, keyboard navigation and reduced-motion support.
- Prefer a small dependency surface and add packages only for concrete requirements.

## Application boundaries
- `src/pages/`: Astro routes and semantic page sections.
- `src/layouts/`: shared document shell and metadata.
- `src/components/`: reusable Astro components and React islands.
- `src/data/`: typed portfolio content and project facts.
- `src/styles/`: design tokens, global styles and responsive foundations.
- `src/lib/`: small framework-independent utilities.

## Rendering strategy
Astro owns the document and semantic sections. The `PortfolioJourney` React island provides a compact illustrated route through the portfolio. A simple SVG car moves along the route according to normal document scroll progress, while each numbered marker is a real anchor link to its corresponding section. The route is a visual navigation aid, not a driving game: it uses no vehicle physics, keyboard steering, pointer steering, or simulated collisions.

The journey navigator is responsive across mobile, tablet, laptop, desktop and wide screens. Native browser scrolling remains in control. Reduced-motion preferences disable nonessential transitions, and all section content remains readable and navigable without the animated indicator.

## Quality gates
Every pull request must pass Astro diagnostics and a production build. Browser tests cover responsive layouts, keyboard navigation, navigation links, reduced-motion behaviour, scene mounting and section transitions. Dependencies are locked; CI verification uses read-only repository permissions, while the narrowly scoped lockfile refresh job can write only to the single rebuild branch.
