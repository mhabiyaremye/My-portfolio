# Mustakim — Portfolio

A content-first personal portfolio built with Astro, strict TypeScript and a small React island. The experience combines accessible semantic content, a full-name personal wordmark, and a scroll-linked illustrated journey through the portfolio.

## Technology
- Astro for static-first pages and content delivery
- TypeScript with Astro's strict configuration
- React for the interactive journey navigator
- SVG/CSS for the illustrated car and route markers
- Native scroll position and Intersection Observer for route progress and active section links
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
- The journey graphic is navigation, not a separate game or physics simulation.
- A small illustrated car follows normal document scroll progress; route markers link directly to portfolio sections.
- All essential content remains semantic HTML and works without animation.
- Reduced-motion preferences are respected; navigation remains fully usable.

## Project status
The semantic portfolio sections, full-name identity system, interactive journey navigation, expanded credentials, verified project source links, icon-based contact links, Netlify Forms contact form, canonical/social metadata, and Netlify build configuration are implemented on the rebuild branch. Remaining release work includes enabling Netlify Forms and configuring its email notification to the portfolio owner's inbox, cross-device visual review, performance checks on real hardware, and review of the connected Netlify site's account-level settings. The previous Vite/React implementation remains available in Git history.
