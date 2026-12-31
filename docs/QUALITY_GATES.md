# Quality gates

## Pull request checks

The GitHub Actions workflow runs on pull requests targeting `main` and on pushes to `main` and rebuild branches. If the branch has no npm lockfile yet, CI bootstraps one on the source branch in a dedicated commit. All subsequent dependency installation uses `npm ci` against the committed lockfile before Astro diagnostics and the production build.

The workflow's write permission is used only for this one-time lockfile bootstrap on the checked-out source branch. It does not write to `main` from a pull-request run. Review the resulting lockfile commit and dependency graph as part of the pull request.

## Merge policy

- Do not merge while required checks are pending or failing.
- Review dependency and lockfile changes before accepting them.
- Keep production deployment separate from validation.
- Squash merge only after explicit approval.
