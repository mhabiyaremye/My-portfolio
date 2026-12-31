# Quality gates

## Pull request checks

The GitHub Actions workflow runs on pull requests targeting `main` and on pushes to `main` and the single rebuild branch. The verification job uses the committed npm lockfile with `npm ci`, then runs Astro diagnostics and a production build.

A narrowly scoped lockfile-refresh job runs only for pushes to `rebuild/astro-typescript-foundation`. It has write permission only to update the lockfile on that branch. It serializes refresh attempts, rebases over newer branch commits, and marks its generated commit to avoid recursive CI. Pull-request verification remains read-only.

## Required review

- Check the complete diff for accidental artifacts, stale files, secrets, and unrelated changes.
- Review dependency additions and the committed lockfile.
- Keep content claims accurate and distinguish active development from released work.
- Verify semantic HTML, keyboard access, responsive layouts, reduced-motion behaviour, and the WebGL fallback.
- Do not merge while required checks are pending or failing.
- Keep production deployment separate from validation.
- Squash merge only after explicit approval.

## Current verification

The automated checks currently cover Astro diagnostics and the production build. Browser-level tests and a real-device visual/performance review remain release gates before this portfolio is considered finished.
