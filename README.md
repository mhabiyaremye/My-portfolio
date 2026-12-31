# Mustakim — Portfolio

A content-first personal portfolio built with Astro, strict TypeScript and a small React island. The experience combines accessible semantic content, a full-name personal wordmark, and a scroll-responsive 3D geometric lettermark.

## Technology
- Astro for static-first pages and content delivery
- TypeScript with Astro's strict configuration
- React for the interactive scene island
- Three.js for real-time 3D rendering, dynamically loaded after idle hydration
- Native Intersection Observer for section-aware lettermark movement
- Playwright for browser-level regression tests
- GitHub Actions for continuous integration
- Netlify as the intended hosting platform

## Requirements
- Node.js 22.23.4 or newer (Node 24 is used in CI)
- npm 10 or newer

## Local development
```sh
npm ci
npm run dev
```

## Quality checks
```sh
npm run check
npm run build
npm run test:e2e
```

Install the Playwright Chromium browser once before running browser tests locally:

```sh
npx playwright install chromium
```

## Repository workflow
1. Keep all rebuild work on `rebuild/astro-typescript-foundation`.
2. Track the work in the existing draft pull request into `main`.
3. GitHub Actions runs Astro diagnostics, a production build, and Chromium regression tests.
4. Dependency lockfile refreshes are limited to the rebuild branch and are committed there.
5. Review the diff and CI results before any merge.
6. Use squash merge only after explicit approval.

Do not create parallel rebuild branches. The `main` branch remains the source of truth. Production deployment is not authorized until hosting and deploy settings are reviewed separately and explicit approval is given.

## Experience principles
- Normal browser scrolling remains in control; there is no scroll hijacking.
- The 3D geometric HM lettermark is decorative and never replaces essential page content.
- The 3D renderer is dynamically imported after idle hydration.
- Pointer movement and section visibility influence the scene.
- Reduced-motion preferences and hidden-tab rendering are respected.
- A static visual fallback is provided when reduced motion is enabled or WebGL is unavailable.
- The scene uses capped device pixel ratio and low-power rendering preferences.

## Project status
The semantic portfolio sections, full-name identity system, deferred 3D lettermark, expanded credentials, verified project source links, icon-based contact links, Netlify Forms contact form, canonical/social metadata, WebGL recovery path, and Netlify build configuration are implemented on the rebuild branch. Remaining release work includes enabling Netlify Forms and configuring its email notification to the portfolio owner's inbox, cross-device visual review, performance checks on real hardware, and review of the connected Netlify site's account-level settings. The previous Vite/React implementation remains available in Git history.
