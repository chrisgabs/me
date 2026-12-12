import { expect, test, type Page } from "@playwright/test";

// Writing pages (REDESIGN_PLAN 2.4 to 2.6). The only post so far is hidden, so:
// - a normal build is checked for hidden posts staying out (first describe);
// - a build with VITE_SHOW_HIDDEN_POSTS=1 (npm run test:smoke runs one) checks the cards, the index
//   and the post page with the Redis sample post (second describe).

// The project has no @types/node; Playwright runs specs in Node, where process exists.
declare const process: { env: Record<string, string | undefined> };

const SHOW_HIDDEN = process.env.VITE_SHOW_HIDDEN_POSTS === "1";
const SLUG = "redis-zset-supply-demand-tracker";
const TITLE = "Building a Real-Time Geospatial Supply and Demand Tracker with Redis ZSET";

function collectErrors(page: Page) {
    const errors: string[] = [];
    page.on("console", (msg) => {
        // @vercel/analytics loads /_vercel/insights/script.js, which vite preview does not serve.
        if (msg.type() === "error" && !(msg.location().url ?? "").includes("/_vercel/insights"))
            errors.push(msg.text());
    });
    page.on("pageerror", (err) => errors.push(err.message));
    return errors;
}

test.describe("writing in a normal build (hidden posts stay out)", () => {
    test.skip(SHOW_HIDDEN, "runs against the normal build");

    test("home keeps the coming-soon line and links to no post", async ({ page }) => {
        await page.goto("/");
        const section = page.locator("#writing");
        await expect(section).toContainText("// coming soon: my two cents on all things");
        await expect(section.locator('a[href^="/writing"]')).toHaveCount(0);
    });

    test("/writing lists nothing", async ({ page }) => {
        const errors = collectErrors(page);
        await page.goto("/writing");
        await expect(page.getByRole("heading", { level: 1 })).toHaveText("Writing");
        await expect(page.locator("header")).toContainText("[0]");
        await expect(page.locator("main")).toContainText("// coming soon: my two cents on all things");
        await expect(page.locator("main a")).toHaveCount(0);
        expect(errors).toEqual([]);
    });

    test("the hidden post's page does not exist", async ({ page }) => {
        const response = await page.goto(`/writing/${SLUG}`);
        expect(response?.status()).toBe(404);
    });
});

test.describe("writing with hidden posts shown (VITE_SHOW_HIDDEN_POSTS=1)", () => {
    test.skip(!SHOW_HIDDEN, "needs a build with VITE_SHOW_HIDDEN_POSTS=1");

    test("home shows the post card and links to /writing", async ({ page }) => {
        await page.goto("/");
        const section = page.locator("#writing");
        const card = section.getByRole("link", { name: new RegExp(TITLE) });
        await expect(card).toHaveAttribute("href", `/writing/${SLUG}`);
        await expect(card).toContainText("2025-11-16");
        await expect(card).toContainText("7 min read");
        await expect(section).toContainText("// more posts on the way");
        await section.getByRole("link", { name: "View all writing →" }).click();
        await expect(page).toHaveURL(/\/writing$/);
    });

    test("/writing groups posts by year and filters by one tag", async ({ page }) => {
        const errors = collectErrors(page);
        await page.goto("/writing");
        await expect(page.locator("header")).toContainText("[1]");
        await expect(page.getByRole("heading", { level: 2, name: "2025" })).toBeVisible();
        const chips = page.getByRole("group", { name: "Filter posts by tag" }).getByRole("button");
        await expect(chips).toHaveText(["All", "Redis", "Go", "H3"]);
        await expect(chips.first()).toHaveAttribute("aria-pressed", "true");
        await page.getByRole("button", { name: "Go", exact: true }).click();
        await expect(page.getByRole("button", { name: "Go", exact: true })).toHaveAttribute("aria-pressed", "true");
        await expect(chips.first()).toHaveAttribute("aria-pressed", "false");
        await expect(page.getByText("1 / 1 posts shown")).toBeVisible();
        await page.getByRole("link", { name: new RegExp(TITLE) }).click();
        await expect(page).toHaveURL(new RegExp(`/writing/${SLUG}$`));
        expect(errors).toEqual([]);
    });

    test("the post renders its header, callout, tables, code and figures", async ({ page }) => {
        const errors = collectErrors(page);
        await page.goto(`/writing/${SLUG}`);
        await expect(page).toHaveTitle(`${TITLE} - Christian Bayquen`);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
            "content",
            "Counting supply and demand across thousands of H3 cells with one Redis sorted set per location, in Go.",
        );
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(TITLE);
        await expect(page.locator("header")).toContainText("7 min read");
        const prose = page.locator(".prose");
        await expect(prose.locator(".callout")).toContainText("Build a high-performance read/write system");
        await expect(prose.locator("h2")).toHaveText([
            "Introduction",
            "The Setup and Assumptions",
            "Glossary Context",
            "Tools Used",
            "Implementation Details",
        ]);
        // The empty last row of the Markdown table is dropped.
        await expect(prose.locator("table tbody tr")).toHaveCount(5);
        await expect(prose.locator(".code-bar span")).toHaveText([
            "json",
            "go",
            "text",
            "text",
            "go",
            "go",
            "go",
            "text",
        ]);
        await expect(prose.locator("figcaption")).toHaveText([
            "Fig. 1 The four entities in the system",
            "Fig. 2 H3 hexagonal cells at different resolutions",
        ]);
        // The image files do not exist yet: gray slots, never broken images.
        await expect(prose.locator(".figure-slot")).toHaveCount(2);
        await expect(prose.locator("img")).toHaveCount(0);
        // Only one visible post: no previous or next card.
        await expect(page.getByRole("navigation", { name: "More posts" })).toHaveCount(0);
        expect(errors).toEqual([]);
    });

    test("Copy puts the code on the clipboard and says Copied", async ({ page, context, browserName }) => {
        test.skip(browserName !== "chromium", "clipboard permissions are Chromium-only here");
        await context.grantPermissions(["clipboard-read", "clipboard-write"]);
        await page.goto(`/writing/${SLUG}`);
        const copy = page.locator(".code-copy").nth(1);
        await copy.click();
        await expect(copy).toHaveText("Copied");
        expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(
            /^func \(s \*Service\) RegisterUnit\(ctx context\.Context, e Event\) error \{/,
        );
        await expect(copy).toHaveText("Copy", { timeout: 3000 });
    });

    test("On this page follows the scroll and the links", async ({ page, viewport }) => {
        await page.goto(`/writing/${SLUG}`);
        const wide = (viewport?.width ?? 0) >= 900;
        const toc = wide ? page.locator("aside nav") : page.locator("article > nav");
        await expect(toc.getByRole("link")).toHaveCount(5);
        await expect(toc.locator('[aria-current="location"]')).toContainText("Introduction");
        await toc.getByRole("link", { name: /Glossary Context/ }).click();
        await expect(page).toHaveURL(/#glossary-context$/);
        await expect(toc.locator('[aria-current="location"]')).toContainText("Glossary Context");
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await expect(toc.locator('[aria-current="location"]')).toContainText("Implementation Details", {
            timeout: 3000,
        });
        if (wide) await expect(page.locator("article > nav")).toBeHidden();
        else await expect(page.locator("aside")).toBeHidden();
    });
});
