# Phase G2 notes (writing)

<!-- SUMMARY (written last) -->

## Starting state

- Branch `refactor/main-page`, HEAD `5ffa3b1` (end of Phase G and H). Working tree: your edits to
  `REDESIGN_PLAN.md`, `docs/design/blueprint(-mobile).dc.html`, and the new untracked
  `post(-mobile).dc.html`, `writing-index.dc.html`, `sample-post-redis.md`. I committed those as they
  were (`d4faa40`) before starting.
- Checks at the start, all passing: `npm run check` 0 errors / 0 warnings; `npm run build` OK; smoke
  52 passed; unit 32 passed; ESLint 0 problems; Prettier clean. Nothing unrelated was failing.
- Versions: SvelteKit 2.70.4, Svelte 5.60.2, Vite 5.4.21, Vitest 3.2.7, adapter-vercel 6.3.5,
  Node 25.2.1 locally.

## Packages added

All are used only by server loads during prerendering (nothing reaches the browser). Each is pure ESM
and works with Vite 5 and Node 20 or newer; checked by the unit tests and the build.

| Package | Version | Why |
| --- | --- | --- |
| gray-matter | 4.0.3 | front matter |
| unified | 11.0.5 | pipeline |
| remark-parse | 11.0.0 | Markdown parser |
| remark-gfm | 4.0.1 | tables |
| remark-rehype | 11.1.2 | Markdown to HTML tree |
| rehype-slug | 6.0.0 | heading ids |
| rehype-stringify | 10.0.1 | HTML output |
| shiki | 4.6.1 | highlighting (JavaScript regex engine, no WebAssembly) |
| unist-util-visit | 5.2.0 | tree walking in my rehype steps |
| hast-util-to-string | 3.0.1 | heading and code text |
| @types/hast (dev) | 3.0.5 | types for the rehype steps |
| @types/mdast (dev) | 4.0.4 | types for the tree |

## Seeing hidden posts (development only)

Hidden posts are dropped by the loader, so a normal build neither lists nor prerenders them. To see
them locally, set the build-time flag:

```sh
VITE_SHOW_HIDDEN_POSTS=1 npm run dev        # dev server
VITE_SHOW_HIDDEN_POSTS=1 npm run build && npm run preview
```

Never set it on Vercel. Why an env flag and not a query flag: the pages are prerendered, so a query
string cannot change what was built. Why `import.meta.env.VITE_…` and not `$env`: SvelteKit 2 does not
allow `$env/dynamic` while prerendering, and `$env/static` fails the build when the variable is unset.
The variable is read only in `src/lib/writing/content.server.ts`, which never reaches the browser.

**The sample post is `hidden: true`.** Flip it in
`src/lib/content/writing/redis-zset-supply-demand-tracker.md` when its images are ready.

## Decisions

Each entry: what was unclear, what I chose, why.

1. **Where the loader lives.** The plan names `src/lib/writing/`. Pure parts (front matter, reading
   time, Obsidian embeds, sorting, rendering) are plain modules with unit tests; the file and
   environment access is in `content.server.ts`, so SvelteKit refuses to bundle it for the browser.
2. **Checking whether an image file exists.** Node's `existsSync` on `static/…` at build time. The
   project has no `@types/node` (adding it would retype timers in client code), so a two-line
   declaration (`src/lib/writing/node-fs.d.ts`) covers the one function used.
3. **Function names at weight 500.** A shiki theme can only say "bold"; a transformer rewrites it to
   500. Operators (`*`, `:=`) stay ink, since the design colors only keywords; JSON keys are accent and
   numbers use the string color, as in the design's code blocks.
4. **Unknown or missing fence language** renders as plain `text` (plan 2.7), labelled `text` in the bar.
5. **Missing images** render as the design's gray slot (16:8, `#EEF1F5`, 1px `#CBD2DC` border) reading
   "image coming soon", with `role="img"` and the alt text as its label. The design draws the H3
   placeholder with a dashed border and the other with a solid one; the pipeline cannot tell them
   apart, so all missing images use the solid border.
6. **Figure captions.** `Fig. N` plus the alt text; images without alt text get just `Fig. N`.
   Numbering counts every figure.
7. **The callout.** Only when the first h2 of the post is "Problem"; its content runs to the next h2
   or `---`. It keeps the heading's id (`#problem`) and is not in "On this page" or the h2 numbering,
   matching the design.
8. **Sample post front matter.** The description is the design's sentence ("Counting supply and
   demand across thousands of H3 cells with one Redis sorted set per location, in Go."), replacing
   "My first blog post". Tags are `Redis, Go, H3`: the home card and the index board show those three;
   only the post board adds "Backend", and the index board's chips are computed from the posts'
   tags, so the three-tag version is the one the data model produces.
9. **Sample post content fixes (plan 2.7), nothing else changed:**
   - "why theo data model" → "why the data model".
   - The draft `### Implementation Details` block (a one-line intro and two bare lists of interface
     names) that sat right before the real `## Implementation Details` section is removed; the design
     goes straight from "Database Layer" to "[05] Implementation Details".
   - The code fence holding only `[ Insert H3 diagram here ]` becomes an image embed,
     `![[h3-resolutions.png|H3 hexagonal cells at different resolutions]]`, using the design's
     caption. Until that file exists it shows the gray slot, as the design does.
   - `![[Pasted image 20251206143957.png]]` gets the design's caption ("The four entities in the
     system"). The file name is kept so the Obsidian export can be dropped in as is.
   - Left as written: em dashes, curly quotes and the remaining wording. The design board rewrites
     some of these (and abridges the later sections), but the plan lists only the issues above.
10. **Images to add before un-hiding:**
    `static/writing/redis-zset-supply-demand-tracker/Pasted image 20251206143957.png` and
    `static/writing/redis-zset-supply-demand-tracker/h3-resolutions.png`. The empty last table row
    is dropped by the pipeline (plan 2.7), not edited out.
11. **Post card layout below 560px.** The plan says the date and read time stack above the title; the
    design's card is a wrapping flex row (date, text column, read time), which at 390px gives date,
    then the text, then the read time at the bottom. The design wins for visuals, so the card copies
    its markup exactly (verified to the pixel at 390, 1024 and 1280).
12. **Home with no visible posts** (every normal build until the sample post is un-hidden): the
    section shows only `// coming soon: my two cents on all things`, without the "View all writing"
    button, so the home page looks exactly as before.
13. **The home page is now prerendered** (`src/routes/+page.server.ts`), so the Writing cards are read
    from the Markdown at build time rather than in a server function at request time. The page has no
    per-request data, so nothing else changes.
14. **An empty `/writing/[slug]`.** SvelteKit fails the build when a prerenderable route renders no
    page; while every post is hidden that is the expected state. `svelte.config.js` tolerates that one
    route (`prerender.handleUnseenRoutes`); any other unseen route still fails the build.
15. **Order of the work.** `resolve()` is typed against existing routes, so the Writing section's links
    needed `/writing` and `/writing/[slug]` to exist. The home-section commit therefore also adds the
    two routes' server loads (prerender, entries, 404) with placeholder pages, filled in by the next
    two commits.
16. **/writing below 900px.** There is no mobile board for the index; it reuses the archive page's
    mobile values (header 24px/20px padding, 32px title, 15px intro; 20px side padding for the filter
    row and the list).
17. **Filter chips on hover.** In the design the chips' inline colors override its `.lnk:hover`
    rule, so hovering a chip changes nothing visible (and on the active chip it would turn the text
    accent on an accent fill). Inactive chips get the usual accent hover; the active chip has none.
18. **The index with no visible posts** shows `[0]`, no filter row, and
    `// coming soon: my two cents on all things`. The board's footnote
    (`// entries marked "Sample" are placeholders…`) and its sample entries are not shipped (plan 2.5).
19. **Tag chip order:** "All", then tags in order of first use, newest post first (the design's script
    does the same over its list).
20. **CodeBlock.** The plan names a `CodeBlock` component, but code blocks live inside the Markdown
    HTML built at prerender time, where Svelte components cannot be mounted. The pipeline writes the
    block (bar, language, Copy button, highlighted `<pre>`), and one `copyCode` action on the post body
    handles every Copy button: it copies the code, shows "Copied" for 1.5s, and announces the result in
    a live region. "Copy failed" shows if the clipboard is unavailable.
21. **Rail between 900px and about 923px.** The design's flex values (rail `0 0 240px`, article
    `1 1 520px`, 32px gap) make the article drop below the rail just above the 900px breakpoint. The
    site keeps them on one row from 900px (`flex-nowrap`), so the article column narrows to about 500px
    there instead.
22. **"↑ Back to top"** links to `#top` (the top bar) rather than calling `scrollTo`, so keyboard focus
    moves to the top as well. "On this page" links set `aria-current="location"` on the current
    section and reuse the home page's `ScrollSpy` (same one-third rule, the last heading at the page
    bottom, and a 900ms hold after a click).
23. **Page title and meta:** `<title>` is "{post title} - Christian Bayquen" (the archive uses the same
    dash style), plus `og:type`, `og:title`, `og:description`, `og:site_name` and
    `article:published_time`. No og:image: none exists for posts yet.
24. **Prose colors** use the site tokens, except the inline-code fill `#F1F5F9`, which the plan
    specifies and which has no token; the code colors (`#92400E` and the others) are in the shiki theme.
25. **Links inside posts** (none in the sample) are accent with an underline; the design does not show
    one.
26. **Landmarks and keyboard scrolling (from an axe scan of the flagged build).** The normal build's
    a11y suite cannot see a post, so I ran axe by hand on `/`, `/writing` and the post at 390, 768 and
    1280 with hidden posts shown. Fixes: the post page's header and body are in `<main>`, with its top bar as
    `<nav aria-label="Site">`. The `/writing` filter row moved inside `<main>`. Table wrappers get
    `tabindex="0"`, as the code `<pre>`s already do, so a table that scrolls sideways at 390 can be
    scrolled from the keyboard. After the fixes, axe reports no violations of any impact on those pages.
27. **Filter chips transition** `color`, `background-color` and `border-color` together
    (`transition-colors`). With only text and border transitioning, the chip that turned off briefly
    showed white text on its new white fill.
28. **Screenshots** are in `screenshots/g2/`, from a build with `VITE_SHOW_HIDDEN_POSTS=1`, at 390,
    768 and 1280. They are not committed: `/screenshots/` is in `.git/info/exclude`, which is local.
    - `home-writing-*`: the home Writing section
    - `writing-index-*`: `/writing`, full page
    - `writing-index-redis-*`: with the Redis chip on
    - `post-*`: the post, full page; `post-top-*`: its first screen
    - `design-*`: the design boards rendered at the same widths, for comparison. The 390 and 768 post
      references use post-mobile.dc.html. Every 390/768 index reference uses the desktop board, since
      there is no mobile one.
