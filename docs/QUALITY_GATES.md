# Quality gates

## Pull request checks

The GitHub Actions workflow runs on pull requests targeting `main` and on pushes to `main` and the single rebuild branch. Verification uses the committed npm lockfile with `npm ci`, audits production and development dependencies with `npm audit --audit-level=high`, runs Astro and TypeScript diagnostics, builds the static site, reports generated JavaScript chunk sizes, installs Chromium, and runs the Playwright browser regression suite against the production build.

A narrowly scoped lockfile-refresh job runs only on pushes to `rebuild/astro-typescript-foundation`. It serializes refresh attempts and can write only to that branch. Pull-request verification remains read-only.

Latest verification on 2 January 2027: push CI **#373** and PR CI **#374** completed successfully for branch head `57df0bb83f3a2af01c824759e593800322bf4a67`. The PR verification passed dependency audit, Astro/TypeScript diagnostics, production build, **33/33 Playwright tests**, and desktop/mobile screenshot artifact upload. The lockfile-refresh job was skipped in the PR run as expected. Earlier push CI #363 on refreshed dependency head `fd9eb88bf67990bde035d2f2c77a2a8272816511` reported **0 npm vulnerabilities**, **0 Astro diagnostics errors/warnings/hints**, and passed **33/33 Playwright tests**. The latest PR run confirms the current documented branch head remains green.

## Browser and accessibility coverage

The Playwright suite verifies:

- Page title, a single primary heading, semantic landmarks, named navigation, and all primary content sections.
- Keyboard-first skip navigation, including focus transfer to the main landmark.
- Desktop navigation and keyboard-only operation of the compact `details/summary` menu.
- CSS provides visible focus indicators for links and form controls; Playwright explicitly checks the compact-menu toggle and contact submit button focus indicators.
- Journey links to all six content sections, scroll progress, active section state, and road/car alignment at desktop and mobile widths.
- Reduced-motion behaviour: no smooth scrolling or unnecessary animation, while all content and navigation remain available.
- Responsive layout and horizontal-overflow checks across 16 widths from 320px to 3840px; journey links and the contact-success page are checked across additional viewport sets.
- Contact form labels, required fields, input length limits, Netlify Forms detection markup, honeypot, submit focus, and the static success destination.
- New-tab external links explicitly include `noopener noreferrer`.
- Contact-success page canonical metadata, `noindex, nofollow`, and absence of homepage Person structured data.
- Canonical, Open Graph and Twitter metadata, homepage-only Schema.org Person data, sitemap contents, and robots directives.
- Verified project links, education and credential content, and social-profile destinations.
- WCAG AA contrast for the muted and accent text tokens on the light surfaces.
- Desktop and mobile full-page visual-review screenshots.

The site owner manually confirmed keyboard-only navigation and visible focus, VoiceOver navigation, and visual/layout checks on a physical iPhone and desktop/laptop browsers on 2 January 2027. These are owner-reported manual checks, not automated CI assertions. Automated and manual checks do not constitute a formal accessibility certification.

## Performance and dependency principles

- Astro serves the portfolio as static HTML; React is limited to the interactive journey navigator.
- Do not add a dependency unless it supports a concrete requirement that cannot be met cleanly with platform features.
- Avoid third-party font requests and unnecessary runtime assets.
- Review generated JavaScript chunk sizes in CI when changing interactive components or dependencies.
- Respect reduced-motion preferences and keep normal browser scrolling in control.
- Keep the illustrated route supplemental; all content and navigation remain available as semantic HTML.

## Netlify configuration

The repository configures a static Astro build with `npm run build`, publishes `dist`, and selects Node 24. Global security headers are defined in `netlify.toml`; hashed Astro assets receive long-lived immutable caching. No SPA fallback redirect is configured because the portfolio uses static routes and native anchor navigation.

The contact form includes Netlify Forms detection markup, a honeypot and a static success page. On 2 January 2027, the site owner confirmed that the Netlify site detects the `contact` form, honeypot spam protection is enabled, and an email notification is configured for new submissions. A real test submission through the deploy preview reached the success page, and the site owner confirmed receipt of the notification email. This verifies the form workflow in the tested deploy-preview context; it does not replace a production-domain submission test after an authorised production deployment.

The site owner also confirmed in the Netlify dashboard on 2 January 2027 that the linked repository is `mhabiyaremye/My-portfolio`, production branch is `main`, branch deploys are set to `None`, PR deploy previews are enabled, and the primary `mustakim-dev-portfolio.netlify.app` domain and HTTPS/certificate status are confirmed. These are owner-reported dashboard checks; they were not independently inspected through a Netlify account connector. The settings were reviewed without changing them or triggering a deployment.

## Required review

- Final diff review completed for PR head `57df0bb`: the 50-file change set matches the Astro migration; old Vite/React entry points and legacy component files are removed; no unrelated or unexpected generated files were identified. A targeted patch scan found no private-key blocks or common AWS/GitHub token formats; it is not a substitute for dedicated secret-scanning tooling.
- Review dependency and lockfile changes; do not claim an audit has passed unless it has actually run.
- Keep content claims accurate and distinguish active development from released work.
- Verify semantic HTML, keyboard access, visible focus, reduced-motion behaviour, responsive layouts, and contrast.
- Inspect desktop and mobile visual-review screenshots; supplement automated viewport checks with physical-device and manual screen-reader testing.
- Do not merge while required checks are pending or failing.
- Keep production deployment separate from validation.
- Squash merge only after explicit approval.

## Remaining release checks

- Validate social previews and submit a production-domain contact form test only after an explicitly authorised production deployment.
- Obtain explicit approval before squash-merging or deploying.
