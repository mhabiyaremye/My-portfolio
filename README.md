# Mustakim — Portfolio

A content-first personal portfolio built with Astro, strict TypeScript and React islands. The experience combines accessible semantic content with a persistent scroll-responsive 3D scene.

## Technology
- Astro for static-first pages and content delivery
- TypeScript with Astro's strict configuration
- React for the interactive scene island
- Three.js and React Three Fiber for real-time 3D rendering
- GSAP ScrollTrigger for section-aware scene choreography
- GitHub Actions for continuous integration
- Netlify as the intended hosting platform

## Requirements
- Node.js 22.23.4 or newer (Node 24 is used in CI)
- npm

## Local development
```sh
npm ci
npm run dev
```

## Quality checks
```sh
npm run check
npm run build
```

## Repository workflow
1. Keep all rebuild work on `rebuild/astro-typescript-foundation`.
2. Track the work in the existing draft pull request into `main`.
3. GitHub Actions runs Astro diagnostics and a production build.
4. Dependency lockfile refreshes are limited to the rebuild branch and are committed there.
5. Review the diff and CI results before any merge.
6. Use squash merge only after explicit approval.

Do not create parallel rebuild branches. The `main` branch remains the source of truth. Production deployment is not authorized until hosting and deploy settings are reviewed separately and explicit approval is given.

## Experience principles
- Normal browser scrolling remains in control; there is no scroll hijacking.
- The 3D scene is decorative and never replaces essential page content.
- Pointer movement and scroll position influence the scene.
- Reduced-motion preferences and hidden-tab rendering are respected.
- A static visual fallback is provided when reduced motion is enabled or WebGL is unavailable.
- The scene uses capped device pixel ratio and low-power rendering preferences.

## Project status
The portfolio's semantic sections and first 3D scene implementation are in progress on the rebuild branch. The next quality milestones are cross-device visual review, browser-level interaction tests, and accessibility/performance checks. The previous Vite/React implementation remains available in Git history.
