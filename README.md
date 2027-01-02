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
- Netlify as the hosting platform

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
2. Track the work in the existing pull request into `main`; keep it on the single rebuild branch.
3. GitHub Actions audits production and development dependencies, runs Astro diagnostics, builds the production site, and executes Chromium regression tests.
4. Dependency lockfile refreshes are limited to the rebuild branch and are committed there.
5. Review the diff and CI results before any merge.
6. Use squash merge only after explicit approval.

Do not create parallel rebuild branches. The `main` branch remains the source of truth. Production deployment is not authorized until explicit approval is given.

## Experience principles
- Normal browser scrolling remains in control; there is no scroll hijacking.
- The journey graphic is navigation, not a separate game or physics simulation.
- A small illustrated car follows normal document scroll progress; route markers link directly to portfolio sections.
- All essential content remains semantic HTML and works without animation.
- Reduced-motion preferences are respected; navigation remains fully usable.

## Accessibility and verification
- Semantic landmarks, a single page-level heading, labelled contact fields, and named navigation landmarks.
- Skip navigation moves keyboard focus to the main landmark.
- Compact navigation uses the native `details/summary` interaction and has an explicit visible keyboard-focus indicator.
- Journey markers and all section links are real keyboard-operable anchors.
- New-tab external links explicitly use `noopener noreferrer`.
- Reduced-motion preferences disable smooth scrolling, transitions, and section-reveal animation without hiding content.
- Automated contrast checks cover the muted and accent text tokens on the light surfaces.
- GitHub Actions runs Astro diagnostics, a production build, generated JavaScript size reporting, and Playwright against the production build. The latest PR and push runs passed **33/33 browser tests**; Astro diagnostics and the production build also passed.
- Desktop and mobile full-page screenshots are generated in CI.
- Manual checks confirmed keyboard navigation and visible focus, VoiceOver navigation, and the portfolio layout on physical iPhone and desktop/laptop browsers (2 January 2027). These are owner-reported checks, distinct from automated CI evidence.

## Release checklist
- [x] Confirm Netlify detects the `contact` form, honeypot protection is enabled, and notification email is configured.
- [x] Submit a real test enquiry through the Netlify deploy preview; confirm success-page redirect and notification email (2 January 2027).
- [x] Verify the linked GitHub repository, production branch (`main`), branch deploys disabled, PR deploy previews enabled, primary Netlify domain, and HTTPS/certificate status in the dashboard (2 January 2027; owner-confirmed).
- [x] Review the deploy-preview experience on physical iPhone and desktop/laptop browsers.
- [x] Complete keyboard-only navigation and VoiceOver checks.
- [x] Complete final PR diff review: the 50-file change set matches the Astro migration; old Vite/React entry points and legacy component files are removed; no unrelated or unexpected generated files were identified. A targeted patch scan found no private-key blocks or common AWS/GitHub token formats, but this is not a substitute for a dedicated secret-scanning service.
- [x] Mark PR #5 ready for review after the latest PR CI passed (2 January 2027).
- [ ] Obtain explicit approval before squash-merging or authorising production deployment.

## Project status
The semantic portfolio sections, full-name identity system, scroll-linked journey navigation, expanded credentials, verified project source links, icon-based contact links, Netlify Forms markup, canonical/social metadata, responsive layouts, keyboard navigation, and CI regression coverage are implemented on the rebuild branch. Netlify form detection, honeypot protection, notification configuration, and a deploy-preview test submission have been verified; the site owner confirmed receipt of the notification email. Netlify's production branch is `main`, standalone branch deploys are disabled, PR previews are enabled, and the primary domain/HTTPS status were confirmed in the dashboard. Manual keyboard, VoiceOver, iPhone and desktop/laptop checks were also confirmed by the site owner. Production-domain form testing and live production verification remain dependent on a separately authorised production deployment. The previous Vite/React implementation remains available in Git history.
