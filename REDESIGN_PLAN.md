# Redesign plan: "Blueprint" direction

Goal: implement the approved Blueprint design in this SvelteKit site, keeping the flat, minimal, thin-line feel.

> **Status: implemented** (phases A–H, on the local branch `refactor/main-page`). Where this plan and the design files disagreed, the design files won:
> - The nav item reads "Experience" (section id `work`), and the projects header reads "Featured projects".
> - Each iris moves up to half its own width, as in the design code.
> - Academic, research and freelance items show a year line and a labelled link button.
> - The scroll-spy keeps its rAF scroll listener (with the design's rule and click lock) rather than IntersectionObserver.
>
> Other decisions:
> - Dark mode was removed. Tailwind 4 was skipped.
> - Below 900px the layout follows the mobile mockup.
> - The email stays a menu (compose or copy).
> - "View all N projects" counts the visible archive items.
> - `/projects` follows section 2.2 and `archive(-mobile).dc.html`; the lightbox follows section 2.3 and `lightbox(-mobile).dc.html`. Unlike the archive design, a card with no images or no links leaves out the empty row (the design's empty rows add a 14px gap).
> - The `galleryExpandable` flag was removed: every project image opens the lightbox.

Source of truth for the visuals: the "Portfolio redesign directions" design canvas, board **B. Blueprint** (link in chat, https://claude.ai/artifact/PjjCyqNnjABiTgEmJa7Piw). A copy of that board's source is saved at `docs/design/blueprint.dc.html` so it can be read without opening the canvas. It is a reference for markup, copy, colors and behavior, not code to paste: it uses a custom `{{hole}}` template syntax.

This plan builds on `REFACTOR_PLAN.md` (structure and dependency upgrades). Read both before starting.

## 1. Recommended order

1. **`REFACTOR_PLAN.md` Phase 0** (safety net: baseline, Playwright, lint).
2. **`REFACTOR_PLAN.md` Phase 1** (split `+page.svelte` into components, extract icons).
3. **`REFACTOR_PLAN.md` Phase 3 steps 1 to 3** (safe updates, Svelte 4 to 5, bits-ui and shadcn). Tailwind 4 stays optional.
4. **This plan, phases A to H.** New code is written for Svelte 5 (runes) so nothing has to be migrated twice.

Why this order: the redesign replaces most of the markup, so doing the structural refactor and the Svelte 5 migration first means the new components start on the final stack. The existing screenshot baseline will *intentionally* stop matching once the redesign starts; from then on compare against the design instead (see Phase H).

If you would rather see the new look sooner, the alternative is to skip step 3 and write the redesign in Svelte 4 syntax, then let the Svelte 5 migration tool convert it. This works, but costs one extra review pass.

## 2. Design spec

### Tokens
| Token | Value | Use |
| --- | --- | --- |
| background | `#FAFAF7` | page and panels |
| grid lines | `rgba(15,23,42,.045)`, 32px squares | page background pattern |
| ink | `#0F172A` | headings, borders, corner marks |
| text | `#334155` | body copy |
| muted | `#55607A` | secondary text, dates, labels |
| line | `#CBD2DC` | hairlines, tag borders |
| surface | `#FFFFFF` | tags, buttons, cards |
| accent | `#0F766E` (teal) | active nav, links, highlights, hover |
| status | `#16A34A` | "Ready to connect" square |

The accent is one constant (CSS variable `--accent`), used for every hover and highlight. All text pairs above meet 4.5:1 contrast on their backgrounds; keep it that way if colors change.

### Type
- **Space Grotesk** (400, 500, 600, 700) for headings and body.
- **IBM Plex Mono** (400, 500) for labels, dates, tags, nav, buttons.
- Replaces Inter (`tailwind.config.js` currently sets `fontFamily.sans` to Inter). Use `font-display: swap`; self-hosting (for example `@fontsource`) is preferred over the Google Fonts link.

### Layout
- Centered container, max width 1280px, 1px ink borders on its left and right edges, on top of the grid background.
- Two columns: left pane 280 to 320px, right pane fluid (`min-width: 0`).
- At 900px and up the left pane is `position: sticky; top: 0; height: 100vh` (use `100svh` on mobile browsers), with the identity and nav at the top and the four link buttons (Resume, GitHub, LinkedIn, Email) pinned to the bottom of the viewport. The pane scrolls internally if the window is very short.
- Below 900px the panes stack. The left pane moves to the top, spans the full container width (no max width, no right border, a 1px bottom border instead), uses the page's horizontal padding with tighter vertical padding, is no longer sticky, and scrolls with the page.

### Left pane (top to bottom)
1. Badge: green square plus "Ready to connect" (mono, uppercase, bordered).
2. Name "Christian Bayquen" (700, about 40px, tight tracking), role "Software Engineer at Angkas", "Philippines · PH" in mono. The inline tech icon row and the "I love automation..." tagline are **removed**.
3. Tech stack summary with two labeled groups:
   - Languages: Golang, Java, Python, JavaScript, SQL.
   - Technologies: GCP, PostgreSQL, Redis, Kafka, Kubernetes, AWS, Docker, Git.
4. Section nav: About 01, Work 02, Projects 03, Writing 04 (mono, uppercase, hairline rows).
5. Bottom: Resume, GitHub, LinkedIn, Email as bordered mono buttons.

### Section header
`[01]` in accent, label in mono uppercase, then a hairline filling the rest of the row.

### Behaviors
- **Nav active state.** The active item is accent-colored with a `■` after its number. Clicking an item sets it active immediately and smooth-scrolls to the section; while that scroll runs, scroll-spy is paused for about 900ms so the highlight does not flicker. While scrolling, the active section is the last one whose top has passed one third of the viewport height; at the very bottom of the page it is always Writing. Add `aria-current="true"` on the active link.
  - Implement as a Svelte action or a small store using `IntersectionObserver` (replaces the current `getBoundingClientRect` scroll handler, which also never removes its listeners).
- **Hover.** Bordered buttons, nav links and project card borders all switch to the accent (text and border) on hover. No dark fill and no white text.
- **Pixel avatar** (About section, replaces the photo):
  - 7 by 7 grid, 196px square box with 10px padding and 3px gaps, corner marks on the box.
  - Shape: a head-and-shoulders template, mirrored left to right from 4 columns. Fixed parts: eye gaps, a narrow neck, wide shoulders. Random parts (per seed): hair on top, cheek/chin cells, shoulder edges.
  - Template rows (columns 0 to 3, mirrored; `p(x)` is true with probability x):
    `[0,0,p(.55),1]`, `[0,p(.6),1,1]`, `[0,1,0,1]`, `[0,1,1,p(.5)]`, `[0,p(.3),p(.7),1]`, `[p(.3),1,1,1]`, `[1,1,1,p(.85)]`.
  - Seed: initial view is always derived from the name "Christian Bayquen" with FNV-1a, plus an optional integer `salt` (default 0) for picking a different starting avatar. PRNG: mulberry32.
  - Build-in on load: filled cells scale from 0.3 and fade in, delayed by `distance from center * 45ms`.
  - Cursor glow: cells within 1.6 cells of the pointer get a soft accent halo and scale 1.12; empty cells nearby get a faint accent tint.
  - Eyes: the two eye gaps (row 3, columns 3 and 5) each hold a small iris square, about half the cell, faint slate gray (`#8B94A5` at about 60% opacity). Each iris slides toward the pointer, up to half a cell, computed per eye from the pointer position relative to that eye (full offset at 120px or more away, proportionally less when closer). Irises fade in after the build-in (about 0.6s delay) and are rebuilt with the avatar on regenerate. Skip the movement under `prefers-reduced-motion`.
  - Centering: when the avatar wraps under the About text on narrow widths, it is centered horizontally (`margin: 0 auto`); beside the text on wide screens it stays at the right.
  - Click: the whole avatar is a `<button>` that picks a new random seed and replays the build-in. Title "Click to regenerate". No caption.
  - `prefers-reduced-motion`: skip build-in and glow animation, keep click regeneration.
- **Work backgrounds.** Each work entry has a thin-line SVG on its right side, `aria-hidden`, `pointer-events: none`, hidden below 760px. The art is invisible at rest and is revealed only by the pointer, as a spotlight:
  - The reveal layer covers the whole entry (not a narrow right strip) so the spotlight never hits a hard edge. The SVG is anchored at the right, drawn at its natural aspect ratio (480 by 300 viewBox, `xMaxYMid meet`) with `overflow: visible`.
  - The layer has about 55% opacity and a CSS mask `radial-gradient(circle 110px at var(--mx) var(--my), #000 0%, rgba(0,0,0,.55) 45%, transparent 100%)`. `--mx` and `--my` are the pointer position in the layer's coordinates, set by one document-level `mousemove` handler; the pointer is ignored (vars set to `-999px`) when it is more than about 40px outside the layer. No entry-wide hover reveal.
  - Touch devices and reduced motion: the art simply stays hidden (it is decorative).
  - Angkas: H3-style hexagon grid with a few shaded accent clusters (demand), a dashed route and driver dots.
  - Oracle: product-structure tree with lifecycle chevrons (PLM).
  - Trend Micro: four-step pipeline, cloud outline, small bar and line dashboard.
  - Entries without an `art` value (for example the hidden SubicBayNews entry if it is ever shown again) simply render without a background.
  - Generate the hex grid in TypeScript (a `hexGrid.ts` helper) instead of shipping hundreds of hand-written polygons.

### Sections
- **About:** accent label, large statement ("Passionate about tackling challenges, automating processes, and building fun and meaningful applications."), one body paragraph, avatar on the right (wraps below on narrow screens). Left-aligned text, not justified.
- **Experience** (nav label "Experience", id `work`): three tabs under the section header, **Work**, **Academic**, **Freelance** (mono uppercase, active tab in accent with a 2px underline; use real `role="tablist"`, `role="tab"`, `aria-selected`, and arrow-key support). The Work tab is a vertical timeline with a 1px ink rule on the left and square nodes (current role filled accent, others outlined). Each entry: mono date and location, `Role · Company ↗` (company is an accent link), bullets (with nested bullets), tags. The Academic tab has two labeled groups, "Academic achievements" (B.S. in Computer Science, Magna cum laude, Saint Louis University) and "Research work" (three papers, each with a year, bullets and a Paper link button). The Freelance tab has the Upwork data-extraction entry and a "View on Upwork" button. All tabs use the same timeline styling; only the Work tab has line-art backgrounds.
- **Projects:** three cards in an auto-fit grid (min 240px), 1px ink border, four small square corner marks, a header bar ("PROJECT 01" and Live or Source), 16:10 image area, title, description, tags, bordered link buttons. Then "View all N projects →", where N is the number of visible archive items counted from the data (the design shows 13, the real count is 18 with SubicBayNews hidden). Keep the existing image gallery inside the 16:10 area; the design only draws a placeholder there. Clicking an image opens the lightbox in section 2.3.
- **Writing:** the latest posts as cards (section 2.4), then "View all writing →". When there are no visible posts, show `// coming soon: my two cents on all things` in mono.

### 2.1 Mobile layout (below 900px; mockup board "B4. Mobile (390px)")
- Single column, no sticky sidebar. Top block, in order: badge, name, role, "Philippines · PH", tech stack groups (Languages, Technologies), then the four link buttons (Resume, GitHub, LinkedIn, Email) wrapped in a row. The block is as tall as its content, not a full-screen intro.
- A **sticky horizontal section nav** sits directly under it: four equal items (About, Work, Projects, Writing), mono uppercase 11px, the active item in accent with a 2px accent underline. Same scroll-spy and click behavior as desktop.
- Experience tabs (Work, Academic, Freelance) stay as a row under the section header.
- Sections use 20px side padding; section headers, tags, buttons and corner marks are unchanged.
- About: statement (22px), paragraph, then the pixel avatar centered below the text.
- Work: the same timeline and bullets; **the line-art backgrounds are hidden** (below 760px).
- Projects: one card per row. Writing: same post card, the date and read time stack above the title (see section 2.4).
- Hover effects do not apply on touch; the avatar still regenerates on tap.

### 2.2 Projects archive page (`/projects`), boards "B5. Projects archive" and "B6. Projects archive, mobile (390px)"
Source of truth: `docs/design/archive.dc.html` and `docs/design/archive-mobile.dc.html`.
- **Page shell.** Same grid background and bordered 1280px container as the home page. No sidebar. Header: a "← Home" bordered button (accent hover), `h1` "Projects archive" (40px desktop, 32px mobile, weight 600, tracking -0.02em), a teal mono count in brackets (`[18]`, the number of visible items, from data), and the existing intro line ("Here are some of the projects I've been working on since I learned how to code.").
- **Desktop (900px and up).** Two columns under the header.
  - Left filter rail: 260 to 300px wide, sticky (`top: 0`, scrolls internally), 1px ink right border. Contents: "Filters" label with a "Clear" button; "Languages" and "Tags" groups (from `constants.languages` and `constants.tags`) as square 16px checkboxes (filled accent with a small white square when on, 1px ink border); a divider; "Showing X of N"; an "Expand all" / "Collapse all" bordered button.
  - Right list: one bordered white card per project, 16px gap.
- **Mobile (below 900px).** Single column. A sticky toolbar under the header (bordered bottom): a "Filters +" button that shows the active count, e.g. "Filters − (2)", an "Expand all" button and "shown / total". Filters open in a white panel below the toolbar with the checkboxes in two columns and a "Clear filters" button. Cards use smaller padding, a 17px title and a 2-column image grid when open; link buttons are 8px 12px.
- **Project card.** Header button (whole row clickable, `aria-expanded`): teal mono index (`01`), title (20px, 17px mobile), tag chips, and a `+` / `−` toggle at the right. Open state adds a 1px divider and: description, image thumbnails (open the lightbox), then link buttons ("GitHub ↗", and "Live site ↗" or "Paper ↗" for research items). Card border goes accent on hover (desktop). `expandedByDefault` from the JSON decides the initial open state.
- **Filter semantics (unchanged from today).** No filter on shows everything; otherwise a project shows when any of its `filterTags` matches any enabled filter. Empty result shows `// no projects match these filters`.
- **Data.** Items come from `projects-archive/data.json` through `visibleItems`; filter state lives in component state and never in the JSON (see 3.1). Hidden items (SubicBayNews) are excluded.
- **Accessibility.** Checkboxes are real inputs (visually hidden) with labels, `aria-expanded` on card headers, focus rings in the accent.

### 2.3 Image lightbox, boards "B7. Image lightbox (desktop)" and "B8. Image lightbox (mobile, 390px)"
Source of truth: `docs/design/lightbox.dc.html` and `docs/design/lightbox-mobile.dc.html`. Replaces the old image popup; keeps its behavior (click an image to enlarge it and move between the project's images).
- **Open.** Clicking any project image (home cards and archive cards) opens the lightbox at that image. The page behind is covered by a full-viewport overlay, `rgba(15,23,42,.72)`, fading in over 180ms.
- **Panel.** Centered, `min(920px, 100% - 80px)` wide on desktop and `100% - 24px` on mobile, max height viewport minus 64px (24px on mobile), `#FAFAF7`, 1px ink border, four corner marks, enter animation 220ms (fade and 8px slide up). Clicking inside the panel never closes it.
- **Top bar.** White, bottom 1px ink border: teal mono counter (`02 / 04`) then the project title, truncated with an ellipsis, and a 28px bordered close button (✕).
- **Desktop stage.** 40px bordered ← and → buttons on both sides of a 16:10 image area (image `object-fit: contain` on the gray `#EEF1F5` slot background). Below it a thumbnail strip: 96px wide, 16:10, 1px border; the current one has an accent border and a 1px accent outline, the others sit at 60% opacity. Footer hints in mono: "← → to navigate" and "Esc to close".
- **Mobile stage.** Image fills the panel width (4:3). Under it: ← and → buttons with a "swipe or use the arrows" hint between them. Thumbnail strip is 64px per thumb and scrolls sideways. Horizontal swipe on the image goes to the next or previous image.
- **Behavior.** Arrow keys, buttons and thumbnails change the image; navigation wraps at both ends. `Esc`, the ✕ button or a click on the dark area closes it. Lock body scroll while open and restore it on close. Move focus into the dialog on open (the close button), trap Tab inside it, and return focus to the thumbnail that opened it. `role="dialog"`, `aria-modal="true"`, `aria-label="Image viewer"`; thumbnails have `aria-label="Show image N"` and `aria-current` on the active one. `prefers-reduced-motion`: no animation.
- **Component.** `src/lib/components/Lightbox.svelte` takes `images`, `title`, `index` (bindable) and `onclose`; one shared instance, opened from `ProjectCard` and the archive card. Preload the neighbouring images. Reuse the existing gallery images as they are.

### 2.4 Writing section on the home page (board "B1 Blueprint", section [04]; also on the mobile board)
- Section header `[04] Writing`, then the **latest 3 visible posts** (newest first) as cards, 12px apart. The design shows one real post.
- **Post card** (an `<a>` to `/writing/<slug>`): white, 1px ink border, 18px padding. Left: date in mono accent (`2025-11-16`, 96px column). Middle: title (600, 20px, goes accent on hover), description (14px, `#334155`), tag chips. Right: `7 min read →` in mono muted, no wrap. Below 560px the date and read time stack above the title. Border goes accent on hover.
- Under the cards: `// more posts on the way` (mono 13px muted, shown when fewer than 3 posts exist) and a bordered "View all writing →" button, linking to `/writing`.

### 2.5 Writing index page `/writing` (board "B9. Writing index (/writing)")
Source of truth: `docs/design/writing-index.dc.html`.
- Same shell as the archive page: grid background, bordered 1280px container, no sidebar. Header: "← Home" button, `h1` "Writing" (40px) with a teal count `[N]`, and an intro line ("Notes on the systems I build: what worked, what did not, and what I would do differently.").
- **Tag filter row** under the header: label "Filter", then chips `All` plus every tag found in visible posts (from the posts' front matter). One active chip at a time: accent border and fill, white text. Right side: `shown / total`. Filter state is component state, never in the content.
- **List:** posts grouped by year (year label in teal mono with a hairline), newest first, in a column max 980px wide. Each row is the same post card as in 2.4. Empty result: `// no posts with this tag yet`.
- The "Sample" entries in the board are layout placeholders only; do not ship them.

### 2.6 Blog post page `/writing/[slug]` (boards "B10. Blog post (desktop)" and "B11. Blog post (mobile, 390px)")
Source of truth: `docs/design/post.dc.html` and `docs/design/post-mobile.dc.html`. The reference article is the Redis ZSET post (`Redis_SDR.md`).
- **Chrome.** A 3px reading-progress bar sticky at the very top (accent fill over `#CBD2DC`, width follows scroll). Top bar: "← All writing" bordered button on the left, site name (mono, uppercase) on the right.
- **Header.** Mono meta line: date in accent, then `N min read` muted. `h1` (40px desktop, 28px mobile, 600, tracking -0.02em, max 880px), the description as a standfirst (18px, 16px on mobile, max 680px), and tag chips. Bottom border 1px ink.
- **Body layout.** Desktop: article column (max 720px) with a sticky 240px "On this page" rail beside it, shown from 900px up. The rail lists the article's `h2` headings with a 1px left rule; the current section is accent-colored with a 2px accent left border (scroll-spy: the last heading whose top is above one third of the viewport). A small "↑ Back to top" button sits under it. Mobile: no rail; the same list appears as a bordered "On this page" box above the article, with `[01]` numbers.
- **Prose styles** (all inside `.prose`, never global):
  - `h2`: mono 12px uppercase with an accent counter `[01]` (CSS counter) and a trailing hairline, 56px above and 20px below, `scroll-margin-top: 24px`.
  - `h3`: Space Grotesk 600, 22px.
  - Paragraphs and list items: 17px / 1.75, `#334155`. Bullet lists use 6px ink squares; numbered lists use accent mono counters (`01`, `02`).
  - Inline code: mono 14px, `#F1F5F9` background, 1px `#CBD2DC` border.
  - **Code blocks:** white, 1px ink border, a header bar with the language in mono caps and a "Copy" button (copies the code and shows "Copied" for 1.5s); body mono 13px / 1.7, horizontal scroll. Highlighting uses only the site palette: keywords accent, strings `#92400E`, comments `#55607A`, function names weight 500.
  - **Tables:** 1px ink border, header row mono uppercase on `#FAFAF7`, hairline row dividers, first column mono, horizontal scroll below 520px.
  - **Figures:** image (or the gray slot while there is none) with a mono caption (`Fig. N ...`) from the image's alt text.
  - **Callout:** a first `## Problem` section is rendered as a bordered white box with four corner marks and an accent mono label instead of a numbered heading.
  - `---` renders as a hairline rule.
- **Footer.** A top border and two bordered cards, "← Previous" and "Next →" (older and newer visible posts), with accent hover. Omit a card when there is none.
- **Meta.** `<title>` is the post title plus the site name; `<meta name="description">` from the description; Open Graph tags from title and description.

### 2.7 Writing content model and rendering
- **Files.** One Markdown file per post in `src/lib/content/writing/<slug>.md`. The slug is the file name, kebab-case (for example `redis-zset-supply-demand-tracker.md`). Images live in `static/writing/<slug>/`.
- **Front matter.** `title` (required), `description` (required, one sentence, used as the standfirst), `date` (required, `YYYY-MM-DD`), `tags` (optional list of strings), `hidden` (optional boolean, the same uniform flag as the JSON content; hidden posts are not listed or built). Reading time is computed at build time from the word count (200 words per minute, rounded up, code blocks counted at half weight). Posts sort by `date`, newest first.
- **Rendering.** Build time only (no client Markdown parser): `gray-matter` for front matter, then a `unified` pipeline (`remark-parse`, `remark-gfm` for tables, `remark-rehype`, `rehype-slug`, `rehype-stringify`) with `shiki` for highlighting using a custom theme built from the palette above. A `src/lib/writing/` module exposes `getPosts()` (visible, sorted), `getPost(slug)` and `getAdjacent(slug)`. Pages load through `+page.server.ts` and set `export const prerender = true`.
- **Authoring conventions handled by the pipeline:**
  - Obsidian image embeds `![[Pasted image 2025.png]]` are converted to normal images pointing at `/writing/<slug>/<file>`; the caption comes from alt text when given as `![[file.png|Caption]]`.
  - The headings list for the "On this page" rail is every `h2` (with `h3` as indented children only if there are more than 8 `h2`s).
  - A first `## Problem` section becomes the callout.
  - Empty table rows are dropped.
  - Code fences without a language render as `text`.
- **Known issues in the sample post to fix in the content, not in code:** the placeholder description "My first blog post", the typo "why theo data model", a second "Implementation Details" heading directly after a short interface list, a code fence containing only `[ Insert H3 diagram here ]`, and the missing image file for `Pasted image 20251206143957.png`.

## 3. Content changes

Source for copy: the updated resume (uploaded in chat) and the design file.

### 3.1 Keep the JSON-per-section workflow, with one uniform hide/show flag

The site is edited by changing JSON files in `src/lib/content/` (one per section). That stays. What exists today, so we do not guess:
- There is **no manual hide/show flag** in the current JSON. The `"visible"` field on every item in `projects-archive/data.json` is *runtime filter state*: `routes/projects/+page.svelte` overwrites it whenever a language filter is toggled, so setting it by hand would not stick.
- `"lastElement"` in `work-experience/data.json` is a layout flag (the timeline's last item has no bottom rule); the page already computes the same thing from the list index.

New convention for every content JSON file:
- Each item may have `"hidden": true`. If the field is missing or `false` the item is shown. Hidden items stay in the file, so showing them again is a one-word edit.
- One helper, `src/lib/content/visibleItems.ts`, filters a list with `item.hidden !== true`. Every section renders through it, so no component needs its own check.
- The projects archive keeps its filter state, but it moves out of the JSON shape: compute `matchesFilter` in the page (derived value) so it can never collide with `hidden`. Remove `"visible"` from the JSON.
- Remove `lastElement` from the JSON and use CSS (`:last-child`) or the list index instead.
- The same flag applies to every item in: work, featured projects, archive projects, academic achievements, research work, and freelance.
- Tech stack lists are plain strings, so to hide one, delete it from the array. (If you later want a flag there too, switch an entry to `{ "name": "Kafka", "hidden": true }` and have the helper accept both forms.)

### 3.2 Specific edits

1. **Work data** (`src/lib/content/main-page/work-experience/data.json`): change the shape to:
   `{ company, url, role, start, end, location, bullets: [{ text, children?: string[] }], tags: string[], art?: "hex" | "plm" | "pipeline", hidden?: boolean }`
   - Angkas: Software Engineer, May 2024 to present, Makati City (Hybrid). Resume bullets: core backend systems (with 4 sub-bullets), production stabilization (with 3 sub-bullets), top-performing individual contributor.
   - Oracle: Associate Applications Engineer, Jun 2023 to May 2024, Makati City (Hybrid). 3 bullets.
   - Trend Micro: Cloud Engineer Intern, Jun to Aug 2022, Pasig City (Remote). 2 bullets. Tags include CloudFormation and GitHub Actions.
   - **SubicBayNews: keep the entry in the JSON but set `"hidden": true`** (decision: removed from the site, kept for later).
   - **Academic and Freelance** (`academic-experience/data.json`, `freelance-experience/data.json`) stay as they are, rendered in the new tabs. Add year fields (`year`) to the academic and research items so the timeline can show them; today the year is inside the title text (for example "(2022)"). Fix the typo "seamleassly" in the freelance entry (should be "seamlessly").
2. **Tech stack data:** new `src/lib/content/main-page/tech-stack.json` with `languages` and `technologies` arrays (lists in section 2). Kafka is included on the site; it is **not** on the current resume PDF.
3. **Resume PDF:** replace `static/resume_bayquen.pdf` with the new resume (done in the repo working tree already; commit it with the rest). It does not mention Kafka, so re-export it from your resume source when you add Kafka there.
4. **Email:** the Email button keeps the site's address, `cbayquen.dev@gmail.com` (not the one on the resume).
5. **Typos and bugs:** "Enginner" to "Engineer"; replace curly quotes in `target=”_blank”` with `target="_blank" rel="noopener noreferrer"`; "cliboard" in the copied-to-clipboard text.
6. Remove the inline tech-icon row and the old "I love automation..." line from the header.
7. **About copy:** use the shorter version from the design (statement plus one paragraph). The longer paragraphs are dropped.
8. **Research and Education:** not added as sections.

## 4. Implementation phases

Each phase ends with `npm run check` and `npm run build` passing, one commit per sub-step, and a stop for review.

### Phase A: Tokens and global styles
- Add the tokens to `tailwind.config.js` (or the Tailwind 4 theme) and CSS variables in `src/app.css`, including `--accent`.
- Install the fonts, drop Inter, set Space Grotesk as the sans family and IBM Plex Mono as mono.
- Add the grid page background and base focus-visible ring (2px accent, offset 2px).
- Shared primitives: `Tag.svelte`, `LinkButton.svelte` (bordered mono button), `CornerMarks.svelte`, `SectionHeader.svelte`.
- Done when: a scratch page shows all primitives matching the design, including hover.

### Phase B: Layout shell, sidebar, nav
- `Sidebar.svelte` with identity, tech stack summary (from `tech-stack.json`), nav, and pinned link buttons; sticky behavior at 900px and up.
- `src/lib/actions/scrollSpy.ts` plus `SideNav.svelte` with click and scroll highlight, `aria-current`, and the 900ms click lock.
- Done when: highlight follows both clicks and scrolling, link buttons stay at the bottom of the viewport while the right pane scrolls, and keyboard navigation works.

### Phase C: Content data
- Update the JSON files as described in section 3, add `visibleItems.ts` and use it in every section, and remove `lastElement` and the archive's `visible` field from the JSON.
- Add a unit test for `visibleItems` (missing flag, `false`, `true`).
- Add TypeScript types for the new shapes in `src/lib/types.ts`.
- Done when: existing pages still build with the new data shape (components adapted).

### Phase D: About and pixel avatar
- `AboutSection.svelte` and `PixelAvatar.svelte` following the avatar spec above, with a unit test for the pattern generator (same name and salt always gives the same grid; every seed has the eye gaps and shoulders).
- Eye irises follow the pointer via a small `pointermove` action (one listener, per-eye transform).
- Done when: the first view is the same on every load, click regenerates, glow, build-in and eye tracking match the design, the avatar is centered when it wraps, and reduced motion is respected.

### Phase E: Experience section
- `ExperienceSection.svelte` with accessible tabs (Work, Academic, Freelance), `WorkEntry.svelte` (timeline, nested bullets, tags) and `AcademicEntry.svelte` / `FreelanceEntry.svelte` (or one shared `TimelineEntry.svelte`).
- `src/lib/components/work-art/` with `HexGridArt`, `PlmTreeArt`, `PipelineArt`, and the `hexGrid.ts` helper, plus a small `spotlight` action that sets `--mx` and `--my`; the invisible-at-rest, 110px radial reveal and hide-below-760px rules.
- Done when: art is invisible until the pointer is near it, the reveal fades smoothly with no hard edge on any side, text stays readable, and the art is hidden on phones.

### Phase F: Projects and Writing (including the mobile layout)
- `ProjectCard.svelte` (corner marks, header bar, 16:10 gallery, tags, link buttons) and the "View all projects" link; `WritingSection.svelte`.
- Done when: cards match the design at 1280, 1024, 768 and 390 widths.

### Phase G: Projects archive page and lightbox
- `src/routes/projects/+page.svelte` restyled to section 2.2, with the filter rail (`FilterRail.svelte`), a mobile toolbar and filter panel, and `ArchiveCard.svelte`. Keep the existing filter logic; filter state is separate from the data.
- `Lightbox.svelte` per section 2.3, wired into the home project cards and the archive cards, with unit or component tests for index wrapping and keyboard handling.
- Done when: filtering, expand and collapse all, and per-card toggles work; the archive matches boards B5 and B6 at 1280, 768 and 390px; the lightbox matches B7 and B8, works with keyboard only, locks scroll, restores focus, and respects reduced motion.

### Phase G2: Writing section, index and posts (do this before Phase H)
- `src/lib/writing/` (loader, pipeline, reading time, adjacent posts) per section 2.7, with unit tests for front matter validation, sorting, hidden posts, reading time and the Obsidian image conversion. Add `redis-zset-supply-demand-tracker.md` as the first post, with its front matter fixed.
- `WritingSection.svelte` and `PostCard.svelte` (section 2.4), wired into the home page and replacing the coming-soon text; the "View all writing" link.
- `/writing` index (`+page.svelte`, section 2.5) with the tag filter, and `/writing/[slug]` (section 2.6): `PostHeader`, `ReadingProgress`, `PostToc` (rail and mobile box, scroll-spy), prose styles, `CodeBlock` with copy button, the Problem callout, previous and next cards.
- Sitemap or RSS is out of scope; add the two routes to the smoke test.
- Done when: the three views match boards B1, B9, B10 and B11 at 1280, 768 and 390px; the post renders tables, code, lists, figures and the callout correctly; the rail highlights the section in view; filters work; hidden posts never appear; the pages are prerendered and `npm run build` passes.

### Phase H: QA and cleanup
- Compare screenshots of `/` against the design at 1280, 1024, 768 and 390 widths (Playwright); review differences by eye and accept or fix.
- Accessibility: axe scan, keyboard-only pass through nav, avatar button, filters, lightbox, writing filters, the post rail and copy buttons, and links, check contrast of any color changed, verify `aria-current`, reduced motion, and that decorative SVGs are `aria-hidden`.
- Performance: Lighthouse before and after (fonts, SVG weight, the 2MB gradient image in `static/`).
- Update `CLAUDE.md` (stack, tokens, component layout) and delete unused components and icons.

## 5. Decisions

Answered:
1. SubicBayNews: hidden on the site, kept in the JSON with `"hidden": true`.
2. Research and Education: not added as sections.
3. About copy: the shorter one from the design.
4. Email: the site's address, `cbayquen.dev@gmail.com`.
5. Kafka: added to the site's tech stack; resume PDF replaced with the new one.
6. Mobile layout: mockup made (board "B4. Mobile (390px)"); spec in section 2.1.
7. Hide/show: keep the JSON-per-section workflow with a uniform `hidden` flag (section 3.1).
8. Academic and Freelance tabs: kept (shown in the design as tabs next to Work).

Still open:
- **Avatar salt.** Keep 0 (pure name seed) unless you pick another value.
- **Tailwind 4 upgrade:** before this plan (cleaner token setup) or skip for now?
- **Dark mode** does not exist today and is out of scope.

## 6. Suggested prompts for Claude Code

- "Read CLAUDE.md, REFACTOR_PLAN.md and REDESIGN_PLAN.md. Do Phase A only. Show me the diff before committing."
- "Do Phase B. Use docs/design/blueprint.dc.html as the visual reference. Stop when check and build pass."
- Repeat one phase at a time, reviewing each diff like a pull request.
