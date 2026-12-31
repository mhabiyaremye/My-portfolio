# Quality gates

## Pull request checks

The GitHub Actions workflow runs on pull requests targeting `main` and on pushes to `main` and the single rebuild branch. Verification uses the committed npm lockfile with `npm ci`, runs Astro diagnostics, builds the static site, installs Chromium, and runs the Playwright browser regression suite.

A narrowly scoped lockfile-refresh job runs on pushes to `rebuild/astro-typescript-foundation`. It has write permission only to update the lockfile on that branch. It serializes refresh attempts and rebases over newer branch commits. Pull-request verification remains read-only.

## Browser coverage

The Playwright suite verifies:
- Main page title, hero heading, section presence, and project names.
- Primary navigation and anchor navigation.
- Keyboard skip-link access.
- Reduced-motion static scene fallback.
- Mobile viewport layout without horizontal overflow and with restrained 3D prominence.
- 3D renderer mounting and scene-state changes when scrolling between sections.
- Desktop and mobile visual-review screenshots.
- WCAG AA contrast for muted and accent text tokens on light surfaces.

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

Automated Chromium checks are not a substitute for a real-device visual review. Test on desktop and mobile hardware, inspect the 3D scene's frame rate and memory use, verify WebGL fallback behaviour on a device without WebGL, and check page performance before release.
