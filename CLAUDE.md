# CLAUDE.md

Personal portfolio site for Christian Bayquen (cbayquen.com). Static-ish content site: one main page plus a projects archive page.

## Stack
- SvelteKit 2 with Svelte 4 today. **Upgrading dependencies (including Svelte 5, bits-ui, Tailwind 4) is welcome** per `REFACTOR_PLAN.md`. Until the Svelte 5 migration is done, write Svelte 4 syntax (`export let`, `$:`) so the codebase stays consistent; after it, use runes.
- TypeScript, Vite 5
- Tailwind CSS 3 (config in `tailwind.config.js`, dark mode via `class`, colors from CSS variables in `src/app.css`)
- shadcn-svelte style UI components built on `bits-ui` 0.13 (in `src/lib/components/ui/`), icons from `lucide-svelte`
- `adapter-auto`, deployed on Vercel (`@vercel/analytics`)

## Commands
- `npm run dev`: dev server
- `npm run build`: production build (must pass before finishing a task)
- `npm run preview`: serve the production build
- `npm run check`: svelte-kit sync + svelte-check (type check; must pass before finishing a task)
- There are no tests or linter yet.

## Layout
- `src/routes/+page.svelte`: main page (very large, ~43KB; prefer extracting components over adding to it)
- `src/routes/projects/+page.svelte`: projects archive
- `src/lib/components/`: app components. Custom ones live in folders as `+page.svelte` (unusual; keep the existing pattern unless asked to change it). `ui/` holds generated shadcn-svelte primitives.
- `src/lib/content/`: all site copy as JSON (`main-page/*/data.json`, `projects-archive/data.json`). Change content here, not in markup.
- `src/lib/components/SEO.svelte`, `ProjectStructuredData.svelte`: SEO and structured data
- `static/`: static assets, including the resume PDF

## Conventions
- Content belongs in JSON under `src/lib/content/`, rendered by components.
- Use Tailwind utility classes and the existing theme tokens (`bg-background`, `text-muted-foreground`, etc.), not hard-coded colors.
- Use the `cn()` helper from `$lib/utils` to merge classes.
- Import via the `$lib` alias.
- Keep dark mode working for every UI change.

## Rules
- Do not edit files in `src/lib/components/ui/` by hand unless asked; they are generated.
- Dependency updates are welcome (see `REFACTOR_PLAN.md` Phase 3), one step per commit. Ask before adding brand-new dependencies.
- Do not touch `.env*`, `node_modules`, or `.svelte-kit`.
- Work on a feature branch; make small commits; never push to `main`. Do not push to any remote unless asked; keep everything local.
- Before saying a task is done: run `npm run check` and `npm run build`, and summarize what changed.

## Current work
- Follow `REFACTOR_PLAN.md`, one step at a time, and stop for review after each step.

## Known quirks
- `components.json` points at `src/app.pcss`, but the stylesheet is `src/app.css`. Fix before running the shadcn-svelte CLI.
- `vite.config.ts` `server.fs.allow` only lists the resume PDF.
