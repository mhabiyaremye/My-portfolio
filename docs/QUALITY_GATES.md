# Quality gates

## Pull request checks

The GitHub Actions workflow runs on pull requests targeting `main` and on pushes to `main` and the single rebuild branch. Verification uses the committed npm lockfile with `npm ci`, runs Astro and TypeScript diagnostics, builds the static site, reports generated JavaScript chunk sizes, installs Chromium, and runs the Playwright browser regression suite against the production build.

A narrowly scoped lockfile-refresh job runs only on pushes to `rebuild/astro-typescript-foundation`. It serializes refresh attempts and can write only to that branch. Pull-request verification remains read-only.

Latest verification on 2 January 2027: push CI **#357** and PR CI **#358** both completed successfully on commit `7503ca4917cc0c537cdf4448b40bfda1f66d0ba5`. The PR run passed Astro/TypeScript diagnostics, the production build, JavaScript size reporting, Playwright browser regression tests, and visual-review screenshot upload. The push run also completed its branch-scoped lockfile-refresh job successfully and passed the verification job. The PR lockfile-refresh job was skipped as intended. These results apply to the current branch head; physical-device and manual screen-reader checks remain outstanding.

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

These checks provide repeatable browser evidence; they do not replace manual screen-reader testing or review on physical devices.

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

Repository configuration does not prove the connected Netlify site's linked repository, production branch, domain, deploy permissions, TLS configuration, or account-level production settings. Review these without triggering a deploy.

## Required review

- Check the complete diff for accidental artifacts, stale files, secrets, and unrelated changes.
- Review dependency and lockfile changes; do not claim an audit has passed unless it has actually run.
- Keep content claims accurate and distinguish active development from released work.
- Verify semantic HTML, keyboard access, visible focus, reduced-motion behaviour, responsive layouts, and contrast.
- Inspect desktop and mobile visual-review screenshots; supplement automated viewport checks with physical-device and manual screen-reader testing.
- Do not merge while required checks are pending or failing.
- Keep production deployment separate from validation.
- Squash merge only after explicit approval.

## Remaining release checks

- Review the connected Netlify repository, production branch, production domain, TLS, deploy permissions and account-level settings.
- Test the production domain after an explicitly authorised production deployment.
- Test on physical desktop and mobile browsers, including keyboard and screen-reader operation.
- Validate social previews after deployment.
- Complete final PR diff and visual review.
- Obtain explicit approval before marking the PR ready, squash-merging, or deploying.
