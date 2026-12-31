# Quality gates

## Pull request checks

The GitHub Actions workflow runs on pull requests targeting `main` and on pushes to `main` and rebuild branches. It installs dependencies, runs Astro diagnostics, and creates a production build.

During the initial framework migration, CI exports the generated npm lockfile as a short-lived artifact so it can be reviewed and committed. The temporary `npm install` bootstrap step will be replaced by `npm ci` as soon as the generated lockfile is checked in.

## Merge policy

- Do not merge while required checks are pending or failing.
- Review dependency and lockfile changes before accepting them.
- Keep production deployment separate from validation.
- Squash merge only after explicit approval.
