# AGENTS.md

Guidance for AI agents working in this repository.

## Project

Matthew Harvey's portfolio: an Astro + Tailwind CSS site with blog/case-study content.
Node 26+ is required (see `.nvmrc` and `package.json` `engines`).

- Blog posts and case studies: `src/data/post/` (Markdown)
- Configuration: `src/config.yaml`
- Site assets: `src/assets/` and `public/`

## Commands

- `npm install` — install dependencies
- `npm run dev` — start the dev server at `localhost:3000`
- `npm run build` — build the production site to `dist/`
- `npm run preview` — serve the production build on port 4321
- `npm run check` — Astro, ESLint, Prettier and duplication checks; `npm run fix` autofixes
- `npm run pulse:local` — audit the local production build against `.pulse.json`

Run `npm run check` and `npm run build` before opening a pull request.

## Pull requests

- Keep each PR focused on one change; split unrelated refactors, fixes and features.
- Use conventional-commit style for the PR title and commits.
- Description: what changed and why, how it was verified, and any follow-ups or limitations.
- Pulse: CI audits the PR build against the merged-`main` baseline from `.github/workflows/pulse-baseline.yml` and posts a sticky comment. Address regressions or update `.pulse.json` when a new cost is intentional. Never gate a PR on production audits.
- UI changes: include production-build (`npm run build && npm run preview`) before/after screenshots in the PR description for every affected route — desktop 1440×900, mobile 390×844, plus light and dark when colours, contrast or theming change — labelled with route, viewport and theme. Attach with `gh pr create --body-file body.md --attach "screenshots/before.png#Before — <route, viewport, theme>"` (repeat per file); `screenshots/` is gitignored, so never commit captures. If there is no visual impact, say "No visual changes" and explain why.
