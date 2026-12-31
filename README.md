# Mustakim — Portfolio

A content-first personal portfolio built with Astro, strict TypeScript and React islands. The finished experience will pair accessible, semantic portfolio content with a persistent scroll-responsive 3D scene.

## Technology
- Astro for static-first pages and content delivery
- TypeScript with Astro's strict configuration
- React for interactive client-side components
- Three.js / React Three Fiber for the 3D experience
- GSAP ScrollTrigger for scroll-linked scene choreography
- GitHub Actions for continuous integration
- Netlify as the intended hosting platform

## Requirements
- Node.js 22.23.4 or newer (Node 24 is used in CI)
- npm

## Local development
```sh
npm ci
npm run dev
```

## Quality checks
```sh
npm run check
npm run build
```

## Repository workflow
1. Keep all rebuild work on `rebuild/astro-typescript-foundation`.
2. Track the work in the existing draft pull request into `main`.
3. GitHub Actions runs Astro diagnostics and a production build.
4. Review the diff and CI results before any merge.
5. Use squash merge only after explicit approval.

Do not create parallel rebuild branches. The `main` branch remains the source of truth. Production deployment is not authorized until hosting and deploy settings are reviewed separately and explicit approval is given.

## Project status
The repository has been replaced with a clean Astro foundation. The temporary landing page is not the finished portfolio. The next implementation milestones are the complete semantic portfolio, the persistent 3D experience, responsive and reduced-motion behaviour, and browser-level quality checks. The previous Vite/React implementation remains available in Git history.
