# Refactor plan: portfolio site

Branch: `refactor/main-page` (local only, do not push).
Goal: break up the 397-line `src/routes/+page.svelte`, clean up structure, then modernize dependencies, with no visual or behavioral regressions along the way.

> **Status:** phases 0–2 and the Svelte 5 upgrade are done. The site was then redesigned per `REDESIGN_PLAN.md` (implemented), so the "no visual regressions" baseline is now the redesign baseline. The remaining Phase 3 upgrades (Tailwind 4, bits-ui 1.x, Vite 6+) still apply.

## What the code looks like today

- `src/routes/+page.svelte` is 43KB but only ~400 lines. Most of the weight is **inline SVG icons** (tech icons, social icons, email/clipboard icons) pasted into the markup.
- It mixes five concerns: SEO, the sidebar header (name, tech icons, nav, social links), scroll-spy logic, an email dropdown with clipboard logic, and the four content sections (about, experience, projects, writing).
- Scroll-spy runs `getBoundingClientRect()` on every scroll event and toggles classes by hand (`classList.add("w-4")`), and its listeners are never removed on destroy.
- Custom components live at `src/lib/components/<name>/+page.svelte`. `+page.svelte` is a SvelteKit route filename, so this naming is misleading.
- No tests, no linter, `adapter-auto` for a Vercel deployment, and `components.json` points at `src/app.pcss` while the file is `src/app.css`.
- Small bugs spotted: curly quotes in `target=”_blank”` (project component), typos "Enginner" and "cliboard" in visible text.

## Principles

1. **Behavior-preserving first.** Refactor commits change structure only. Fixes and upgrades go in separate commits so any step can be reverted alone.
2. **One concern per commit**, each ending with `npm run check` and `npm run build` passing.
3. **Prove "no visual change" with screenshots**, not by eyeballing.
4. Do not change visible copy without asking (the typo fixes are proposed, not assumed).

## Phase 0: Safety net

1. Create the branch, commit `CLAUDE.md` and this plan.
2. Record a baseline: `npm install`, `npm run check`, `npm run build` (note any existing errors or warnings so they aren't blamed on the refactor).
3. Add Playwright as a dev dependency with a small script that screenshots `/` and `/projects` at 390px, 768px and 1280px wide, in light and dark mode. Save to `tests/screenshots/baseline/` (gitignored) and add a compare step.
4. Add a smoke test: both pages load with no console errors, the four nav buttons scroll to their sections, and the email menu opens.
5. Add ESLint + Prettier (svelte plugins) and a `lint` script. Format as a **separate commit** so formatting noise doesn't hide real diffs.

Exit check: `check`, `build`, `lint`, smoke test and baseline screenshots all exist and run.

## Phase 1: Refactor `+page.svelte` (Svelte 4 syntax, no upgrades yet)

Each step is one commit; screenshots must match baseline after each.

1. **Extract icons.** Move inline SVGs into `src/lib/components/icons/` (one small component per icon, or a single `TechIcon.svelte` driven by a name). Move the tech list (`Golang`, `SvelteKit`, `Python`, ...) into `src/lib/content/main-page/tech-stack.json` or a typed array. This alone removes most of the file's bulk.
2. **Extract `ContactMenu.svelte`.** The email dropdown plus `copyTextToClipboard` and `copiedToClipboard` state. Use `.catch` on the clipboard promise (the current try/catch won't catch async rejection).
3. **Extract `SidebarNav.svelte` and `SocialLinks.svelte`.** Drive the nav from an array of `{ id, label }` instead of four copy-pasted `<li>` blocks.
4. **Extract section components:** `AboutSection`, `ExperienceSection`, `ProjectsSection`, `WritingSection` under `src/lib/components/sections/`. The page becomes SEO + layout + the sections.
5. **Replace scroll-spy** with a small `IntersectionObserver`-based Svelte action (or store) in `src/lib/actions/scrollSpy.ts`. Drive the active state with a class binding instead of `classList` mutations, and clean up on destroy. This changes behavior slightly, so verify manually: highlight must match at each section boundary, including the last section near page bottom.
6. **Rename components** from `<name>/+page.svelte` to `<Name>.svelte` and update imports (`WorkExperience`, `Project`, `ProjectViewMore`, `Experience`).
7. **Type the content.** Add interfaces for the JSON data (`Project`, `WorkEntry`, ...) in `src/lib/types.ts` and use them in component props.
8. Apply the same treatment to `src/routes/projects/+page.svelte` (7KB) where it shares pieces with the main page.

Exit check: `src/routes/+page.svelte` is under ~100 lines of markup with no inline SVG; screenshots identical; smoke test green.

## Phase 2: Small fixes (separate commits, ask before changing visible text)

- Fix `target=”_blank”` curly quotes and add `rel="noopener noreferrer"`.
- Fix typos "Enginner" and "cliboard".
- Fix `components.json` CSS path (`src/app.css`).
- Remove commented-out code blocks left in the markup.
- Switch `adapter-auto` to `adapter-vercel`, since the site deploys on Vercel.

## Phase 3: Dependency upgrades (one commit per step, check + build + smoke test after each)

Look up current versions and migration guides before each step; don't assume.

1. **Safe updates first:** `npm outdated`, then bump patch/minor versions (SvelteKit, Vite, TypeScript, svelte-check, postcss, autoprefixer). Fix anything that breaks.
2. **Svelte 4 → 5:** run the official migration (`npx sv migrate svelte-5`), then review the diff by hand. Convert `export let` to `$props()`, `$:` to `$derived`/`$effect`, `on:click` to `onclick`, `<slot>` to snippets where the tool leaves them. Small components make this much easier, which is why it comes after Phase 1.
3. **UI layer:** upgrade `bits-ui` and the shadcn-svelte components together (they're coupled to the Svelte major version). Regenerate `ui/` components with the CLI and re-apply any local tweaks. Replace `lucide-svelte` with the current Lucide Svelte package if it has moved.
4. **Tailwind 3 → 4** (optional, do last): official upgrade tool, then re-run screenshot comparisons carefully since defaults changed. Drop `@tailwindcss/aspect-ratio` if native `aspect-*` utilities cover it.
5. Update `CLAUDE.md` to the new versions and conventions at the end.

Exit check: no deprecation warnings in `npm run build`, `npm audit` reviewed, screenshots match (or differences are reviewed and accepted deliberately).

## Risks

- Scroll-spy rewrite (Phase 1 step 5) is the only intentional behavior change in the refactor. Test by scrolling slowly and jumping via nav.
- Svelte 5 + bits-ui + shadcn upgrades are interdependent. Do them on a branch off the refactor branch if they get messy.
- Large video/image assets in `static/` (the gradient image is ~2MB) are out of scope here, but worth optimizing later.

## Suggested prompts for Claude Code

- Phase 0: "Read REFACTOR_PLAN.md. Do Phase 0 only. Stop and show me the diff before committing."
- Phase 1: "Do Phase 1 step 1 only. Screenshots must match baseline. Commit when check, build and the smoke test pass."
- Then repeat one step at a time, reviewing each diff before moving on.
