# Mustakim — Portfolio

A content-first personal portfolio built with Astro, strict TypeScript and React islands. The experience will include a scroll-responsive 3D scene, while all essential content remains accessible as semantic HTML.

## Technology
- Astro for static-first pages and content delivery
- TypeScript with Astro's strict configuration
- React for interactive client-side components
- Three.js / React Three Fiber for the planned 3D experience
- GSAP ScrollTrigger for scroll-linked scene choreography
- GitHub Actions for continuous integration
- Netlify as the intended hosting platform

3D and animation dependencies will be introduced in a dedicated implementation milestone after the static foundation is verified.

## Requirements
- Node.js 22.23.4 or newer (Node 24 is used in CI)
- npm

## Local development
```sh
npm install
npm run dev
```

For the first-ever dependency setup only, if the repository has no lockfile yet, use `npm install`; CI will commit the generated lockfile to the active rebuild branch.\n\n## Quality checks
```sh
npm run check
npm run build
```

## Repository workflow
1. Work on a focused feature branch.
2. Open a pull request into `main`.
3. GitHub Actions runs type/diagnostic checks and a production build.
4. Review the diff and CI results before merging.
5. Merge by squash only after explicit approval.

The `main` branch remains the source of truth. Production deployment is intentionally not configured by this repository foundation; hosting and deploy permissions must be reviewed separately before release.

## Project status
The repository is being rebuilt from a clean Astro foundation. The previous Vite/React implementation is retained in Git history, not carried forward as active application code.
