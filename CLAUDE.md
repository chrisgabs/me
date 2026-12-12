# CLAUDE.md

Personal portfolio site for Christian Bayquen (cbayquen.com). Static-ish content site: one main page plus a projects archive page, in the "Blueprint" design (`REDESIGN_PLAN.md`, reference files in `docs/design/`).

## Stack
- SvelteKit 2 with Svelte 5. Write runes (`$props`, `$state`, `$derived`, `$effect`, `onclick` and callback props instead of `createEventDispatcher`). The generated `src/lib/components/ui/` still uses Svelte 4 syntax (legacy mode) until it is regenerated, so pass events to those components with `on:click`.
- **Upgrading dependencies (including Tailwind 4 and bits-ui/shadcn-svelte 1.x) is welcome** per `REFACTOR_PLAN.md`.
- TypeScript, Vite 5
- Tailwind CSS 3 (config in `tailwind.config.js`). Light only: there is no dark mode.
- Fonts from `@fontsource` (imported in `src/routes/+layout.svelte`): Space Grotesk (`font-sans`) and IBM Plex Mono (`font-mono`), with the design's plain `sans-serif` / `monospace` fallbacks.
- `bits-ui` 0.22 for the email dropdown; `ui/` keeps only the generated `button`, `carousel` (embla) and `dropdown-menu`. `lucide-svelte` (pinned to 0.415.0) is only imported by those generated files.
- `@sveltejs/adapter-vercel`, deployed on Vercel (`@vercel/analytics`). Local builds set the runtime to `nodejs24.x` in `svelte.config.js` because the adapter rejects odd Node versions.
- `@melt-ui/svelte` has an npm override in `package.json` (bits-ui 0.22 pins a version whose peer range stops below Svelte 5). Drop it when bits-ui is upgraded.

## Commands
- `npm run dev`: dev server
- `npm run build`: production build (must pass before finishing a task)
- `npm run preview`: serve the production build
- `npm run check`: svelte-kit sync + svelte-check (type check; must pass before finishing a task)
- `npm run test:unit`: vitest (`src/**/*.test.ts`: avatar generator, hex grid, content shape, filters, lightbox navigation)
- `npm run test:smoke`: Playwright smoke tests at 390, 768, 1024 and 1280: navigation and scroll-spy, email menu, resume, tabs, projects, the lightbox (keys, wrapping, focus trap, closing), the `/projects` archive (filters, expand and collapse, links, thumbnails); `tests/writing.spec.ts` runs twice, first on a build with `VITE_SHOW_HIDDEN_POSTS=1` (port 4174: home card, `/writing` filter, the post page, Copy, "On this page"), then on the normal build, where the Redis post is public so the same tests run (leaving hidden posts out is covered by the unit tests)
- `npm run test:a11y`: axe scan at all four widths (home tabs, email menu, lightbox, archive filtered and expanded); fails on serious or critical violations
- `npm run test:screens:strict`: pixel-exact full-page screenshots at 390, 768, 1024 and 1280 against the local, gitignored baseline in `tests/screenshots/baseline/` (the pre-redesign images are in `baseline/pre-redesign/`). `npm run test:screens:update` rewrites the baseline; only do that for an intended visual change.
- `npm run lint` (Prettier + ESLint; ESLint is at 0 problems, keep it there), `npm run format`

## Layout
- `src/routes/+page.svelte`: main page shell (sidebar, mobile nav, the four sections)
- `src/routes/projects/+page.svelte`: projects archive (filter and open state, header, list)
- `src/routes/+layout.svelte`: fonts, analytics and the one shared `Lightbox`
- `src/lib/components/`:
  - `blueprint/`: primitives (`Tag`, `LinkButton`, `CornerMarks`, `SectionHeader`, `StatusBadge`)
  - `layout/`: `Sidebar`, `SideNav`, `MobileNav`, `SidebarLinks`, `EmailMenu`, `TechStackSummary`
  - `sections/`: `AboutSection`, `ExperienceSection` (tabs), `ProjectsSection`, `WritingSection`
  - `about/PixelAvatar`, `experience/` (timeline entries, `work-art/` line art and its reveal layer), `projects/ProjectCard`, `archive/` (`FilterRail` from 900px, `ArchiveToolbar` below it, `FilterOption`, `ArchiveCard`), `utility/gallery` (the home cards' carousel)
  - `Lightbox.svelte` and `lightbox/` (`lightbox.svelte.ts` shared state: call `lightbox.open(images, title, index, opener)`; `lightboxNav.ts` wrapping, keys and swipes)
  - `ui/`: generated shadcn-svelte primitives (do not edit by hand)
- `src/lib/actions/`: `eyeTracking`, `spotlight`, `autoplayWhenVisible`
- `src/lib/navigation/`: `sections.ts` (reads `content/main-page/sections.json`, validates ids, numbers the visible sections) and the `ScrollSpy` class (rAF scroll listener, click lock)
- `src/lib/avatar/generate.ts`: deterministic pixel avatar (seeded from the name)
- `src/lib/writing/`: the blog loader and Markdown pipeline (front matter validation, reading time, Obsidian image embeds, shiki highlighting, the Problem callout, the table of contents); posts are Markdown in `src/lib/content/writing/*.md`, rendered at prerender time only. `hidden: true` posts are left out of every build unless `VITE_SHOW_HIDDEN_POSTS=1` is set (see `docs/G2_NOTES.md`). Post images go in `static/writing/<slug>/`.
- `src/routes/writing/`: the `/writing` index (tag filter) and `/writing/[slug]` post pages; `components/writing/` holds `PostCard`, the post header, rail, progress bar, previous and next cards, and `prose.css`
- `src/lib/content/`: all site copy as JSON (`main-page/*/data.json`, `main-page/tech-stack.json`, `projects-archive/data.json`), plus `visibleItems` and `matchesFilters`. Types in `src/lib/types.ts`.
- `src/lib/components/SEO.svelte`: SEO meta tags
- `static/`: static assets, including the resume PDF (`/resume_bayquen.pdf`)
- `docs/design/`: the design reference files (desktop and 390px mobile)

## Conventions
- Main-page section order, nav labels, headings and hiding live in `src/lib/content/main-page/sections.json`; numbers (01, 02…) come from position, never type them. A new section needs its id in `SECTION_IDS` and a branch in `src/routes/+page.svelte`. Sections must not carry their own bottom border or end-of-page padding: `<main>` adds both by position.
- Content belongs in JSON under `src/lib/content/`, rendered by components. To hide an item without deleting it, set `"hidden": true` (work, academic, research, freelance, featured and archive projects); components render lists through `visibleItems()`.
- Colors are design tokens: RGB triplets in `src/app.css` (`--bp-*`, `--accent`) exposed as Tailwind colors `paper`, `ink`, `copy`, `subtle`, `line`, `surface`, `tint`, `status`, `iris`, `accent`. Use those, not hard-coded colors. (SVG line art uses the design's hex values.)
- Below 900px the layout follows the mobile mockup (`min-[900px]:` / `max-[899px]:`); keep both widths working.
- Respect `prefers-reduced-motion` for anything that moves (`prefersReducedMotion()` in `$lib/utils`).
- Use the `cn()` helper from `$lib/utils` to merge classes.
- Import via the `$lib` alias; link to app routes through `resolve()` from `$app/paths`.

## Rules
- Do not edit files in `src/lib/components/ui/` by hand unless asked; they are generated.
- Dependency updates are welcome (see `REFACTOR_PLAN.md` Phase 3), one step per commit. Ask before adding brand-new dependencies.
- Do not touch `.env*`, `node_modules`, or `.svelte-kit`.
- Work on a feature branch; make small commits; never push to `main`. Do not push to any remote unless asked; keep everything local.
- Before saying a task is done: run `npm run check` and `npm run build`, and summarize what changed.

## Current work
- `REFACTOR_PLAN.md` phases 0–2 and the Svelte 5 upgrade, and `REDESIGN_PLAN.md` phases A–H, are done on `refactor/main-page` (local).

## Known quirks
- `SEO.svelte` ships its JSON-LD as literal `JSON.stringify(...)` text (expressions in a raw `<script>` are not evaluated), so the structured data is invalid.
- `vite.config.ts` `server.fs.allow` only lists the resume PDF.
- Many archive projects' `filterTags` are descriptive tags that are not filter options (only `constants.languages` and `constants.tags` appear as filters).
