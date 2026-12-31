# Quality gates

## Pull request checks

The GitHub Actions workflow runs on pull requests targeting `main` and on pushes to `main` and the single rebuild branch. Verification uses the committed npm lockfile with `npm ci`, runs Astro diagnostics, builds the static site, installs Chromium, and runs the Playwright browser regression suite.

A narrowly scoped lockfile-refresh job runs on pushes to `rebuild/astro-typescript-foundation`. It has write permission only to update the lockfile on that branch. It serializes refresh attempts and rebases over newer branch commits. Pull-request verification remains read-only.

## Browser coverage

The Playwright suite verifies:
- Main page title, hero heading, section presence, and the selected project names.
- Primary navigation and anchor navigation, including the separate credentials section.
- Full-name header identity and custom geometric lettermark.
- Contact section has accessible icon-only GitHub, LinkedIn and email links; no WhatsApp link is rendered without a confirmed destination.
- Footer contains only the copyright line and no repeated social links.
- Contact form includes required fields, Netlify Forms detection attributes, spam honeypot and a real success destination.
- Keyboard skip-link access and semantic document landmarks.
- Accessible names for links and a single primary heading.
- Canonical URL, Open Graph metadata, and Twitter card metadata.
- Confirmed education and credential entries, with verified source links for public repositories and no fabricated links for unlinked work.
- Reduced-motion static scene fallback.
- WebGL initialization failure and static fallback availability.
- WebGL context-loss handling and restoration of rendering.
- Mobile viewport layout without horizontal overflow and with restrained 3D prominence.
- 3D renderer mounting and scene-state changes when scrolling between sections.
- Desktop and mobile visual-review screenshots.
- WCAG AA contrast for muted and accent text tokens on light surfaces.
- Netlify build, publish, security-header, and no-unnecessary-SPA-redirect configuration.

## 3D resilience and efficiency

The 3D scene is decorative and must never block access to the portfolio content. It dynamically imports Three.js after idle hydration, pauses while the document is hidden, respects reduced-motion preferences, caps device pixel ratio, and targets 30 fps on devices reporting four or fewer CPU cores or 4 GB or less of device memory (60 fps otherwise). Lower-powered devices also disable antialiasing and use a 1.0 pixel ratio cap. If WebGL initialization fails or its graphics context is lost, the static geometric lettermark remains available. The animated mark uses shared box geometry and two restrained materials; teardown disposes each unique GPU resource once.

Automated context-loss tests simulate browser events. They do not replace testing on actual devices and graphics drivers.

## Netlify configuration

The repository configures a static Astro build with `npm run build`, publishes `dist`, and selects Node 24. Global security headers are defined in `netlify.toml`; hashed Astro assets receive long-lived immutable caching. No SPA fallback redirect is configured because this is a static portfolio with no client-side route system. Anchor links and the static root page do not require rewrite rules.

Netlify's file-based configuration takes precedence over conflicting values in the site's UI. Repository configuration does not prove the connected Netlify site's dashboard settings, linked repository, production branch, environment variables, domain, or deploy permissions. Those account-level settings must be reviewed in Netlify without triggering a deploy.

## Required review

- Check the complete diff for accidental artifacts, stale files, secrets, and unrelated changes.
- Review dependency and lockfile changes.
- Keep content claims accurate and distinguish active development from released work.
- Verify semantic HTML, keyboard access, responsive layouts, reduced-motion behaviour, and the WebGL fallback.
- Confirm Three.js remains dynamically imported and the initial page bundle does not eagerly load the 3D renderer.
- Do not merge while required checks are pending or failing.
- Keep production deployment separate from validation.
- Squash merge only after explicit approval.

## Remaining release checks

Automated Chromium checks are not a substitute for a real-device visual review. Test on desktop and mobile hardware, inspect 3D frame rate and memory use on representative low-powered devices, and verify social previews using external metadata validators. Review the actual Netlify site settings separately. Do not deploy as part of this review.
