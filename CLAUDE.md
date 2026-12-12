# CLAUDE.md

Personal portfolio site for Christian Bayquen (cbayquen.com). Static-ish content site: one main page plus a projects archive page.

## Stack
- SvelteKit 2 with Svelte 5. Write runes (`$props`, `$state`, `$derived`, `$effect`, `onclick` and callback props instead of `createEventDispatcher`). The generated `src/lib/components/ui/` still uses Svelte 4 syntax (legacy mode) until it is regenerated, so pass events to those components with `on:click`.
- **Upgrading dependencies (including Tailwind 4 and bits-ui/shadcn-svelte 1.x) is welcome** per `REFACTOR_PLAN.md`.
- TypeScript, Vite 5
- Tailwind CSS 3 (config in `tailwind.config.js`, dark mode via `class`, colors from CSS variables in `src/app.css`)
- shadcn-svelte style UI components built on `bits-ui` 0.22 (in `src/lib/components/ui/`), icons from `lucide-svelte` (pinned to 0.415.0: later versions change or drop icons the site uses)
- `@sveltejs/adapter-vercel`, deployed on Vercel (`@vercel/analytics`). Local builds set the runtime to `nodejs24.x` in `svelte.config.js` because the adapter rejects odd Node versions.
- `@melt-ui/svelte` has an npm override in `package.json` (bits-ui 0.22 pins a version whose peer range stops below Svelte 5). Drop it when bits-ui is upgraded.

## Commands
- `npm run dev`: dev server
- `npm run build`: production build (must pass before finishing a task)
- `npm run preview`: serve the production build
- `npm run check`: svelte-kit sync + svelte-check (type check; must pass before finishing a task)
- `npm run test:smoke`: Playwright smoke test (desktop)
- `npm run test:screens:strict`: pixel-exact screenshot comparison against the local, gitignored baseline in `tests/screenshots/baseline/`. `npm run test:screens:update` rewrites the baseline; only do that for an intended visual change.
- `npm run lint` (Prettier + ESLint), `npm run format`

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
- `SEO.svelte` and `ProjectStructuredData.svelte` ship their JSON-LD as literal `JSON.stringify(...)` text (expressions in a raw `<script>` are not evaluated), so the structured data is invalid.
- `vite.config.ts` `server.fs.allow` only lists the resume PDF.
