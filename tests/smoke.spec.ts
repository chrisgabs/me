import { expect, test, type Page } from "@playwright/test";
import sectionsConfig from "../src/lib/content/main-page/sections.json" with { type: "json" };

// Console errors that are expected in local preview and are not site bugs.
// Keep this list short and explain every entry.
const ALLOWED_ERRORS: { reason: string; matches: (text: string, url: string) => boolean }[] = [
    {
        // @vercel/analytics loads /_vercel/insights/script.js, which only exists on Vercel.
        // Under `vite preview` it returns 404.
        reason: "Vercel analytics script is not served by vite preview",
        matches: (_text, url) => url.includes("/_vercel/insights"),
    },
];

function collectErrors(page: Page) {
    const errors: string[] = [];
    page.on("console", (msg) => {
        if (msg.type() !== "error") return;
        const url = msg.location().url ?? "";
        if (ALLOWED_ERRORS.some((a) => a.matches(msg.text(), url))) return;
        errors.push(`console.error: ${msg.text()} (${url})`);
    });
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    return errors;
}

for (const path of ["/", "/projects", "/writing"]) {
    test(`${path} loads without console errors`, async ({ page }) => {
        const errors = collectErrors(page);
        const response = await page.goto(path, { waitUntil: "load" });
        expect(response?.status()).toBe(200);
        await page.waitForLoadState("networkidle");
        expect(errors).toEqual([]);
    });
}

test.describe("home page navigation", () => {
    // The visible sections in page order, as content/main-page/sections.json lists them.
    const sections = (sectionsConfig.sections as { id: string; navLabel: string; hidden?: boolean }[])
        .filter((section) => section.hidden !== true)
        .map(({ navLabel, id }) => ({ label: navLabel, id }));
    const first = sections[0];
    const last = sections[sections.length - 1];

    /** The section nav shown at this width: the sidebar nav (900px+) or the sticky mobile nav. */
    const sectionNav = (page: Page) => page.locator('nav[aria-label="Sections"]').filter({ visible: true });

    async function expectActive(page: Page, id: string) {
        const nav = sectionNav(page);
        await expect(nav.locator('[aria-current="true"]')).toHaveCount(1);
        await expect(nav.locator('[aria-current="true"]')).toHaveAttribute("href", `#${id}`);
    }

    test.beforeEach(async ({ page }) => {
        await page.goto("/");
    });

    test(`${first.label} (the first section) is active on load`, async ({ page }) => {
        await expectActive(page, first.id);
    });

    for (const { label, id } of sections) {
        test(`nav "${label}" scrolls to #${id} and highlights it at once`, async ({ page }) => {
            await sectionNav(page).getByRole("link", { name: label }).click();
            await expectActive(page, id);
            await expect(page.locator(`#${id}`)).toBeInViewport();
        });
    }

    for (const { id } of sections.slice(0, -1)) {
        test(`scroll-spy highlights #${id} once its top passes a third of the viewport`, async ({ page }) => {
            await page.evaluate((id) => {
                const top = document.getElementById(id)!.getBoundingClientRect().top + scrollY;
                scrollTo({ top: top - innerHeight / 3 + 2, behavior: "instant" });
            }, id);
            await expectActive(page, id);
        });
    }

    test(`${last.label} (the last section) is active at the bottom of the page`, async ({ page }) => {
        await page.evaluate(() => scrollTo({ top: document.scrollingElement!.scrollHeight, behavior: "instant" }));
        await expectActive(page, last.id);
    });

    test("email menu opens and shows the address", async ({ page }) => {
        await page.locator("#email-trigger").click();
        await expect(page.locator("#email")).toHaveText("cbayquen.dev@gmail.com");
        await expect(page.getByRole("menuitem", { name: "Compose email" })).toHaveAttribute(
            "href",
            /^mailto:cbayquen\.dev@gmail\.com/,
        );
    });

    test("resume link points at the PDF", async ({ page }) => {
        await expect(page.locator("header").getByRole("link", { name: "Resume" })).toHaveAttribute(
            "href",
            "/resume_bayquen.pdf",
        );
        const response = await page.request.get("/resume_bayquen.pdf");
        expect(response.status()).toBe(200);
        expect(response.headers()["content-type"]).toContain("application/pdf");
    });

    test("sidebar link buttons stay in view at the bottom of the page (900px and up)", async ({ page, viewport }) => {
        test.skip((viewport?.width ?? 0) < 900, "the sidebar is not sticky below 900px");
        await page.evaluate(() => scrollTo({ top: document.scrollingElement!.scrollHeight, behavior: "instant" }));
        for (const name of ["Resume", "GitHub", "LinkedIn"]) {
            await expect(page.locator("header").getByRole("link", { name })).toBeInViewport();
        }
        await expect(page.locator("#email-trigger")).toBeInViewport();
    });
});

test.describe("experience tabs", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("/");
    });

    test("clicking a tab shows its panel", async ({ page }) => {
        await expect(page.locator("#panel-work")).toBeVisible();
        await page.getByRole("tab", { name: "Academic" }).click();
        await expect(page.getByRole("tab", { name: "Academic" })).toHaveAttribute("aria-selected", "true");
        await expect(page.locator("#panel-academic")).toBeVisible();
        await expect(page.locator("#panel-work")).toBeHidden();
        await expect(page.locator("#panel-academic").getByRole("link", { name: "Paper ↗" })).toHaveCount(3);
    });

    test("arrow keys, Home and End move between tabs", async ({ page }) => {
        const tab = (name: string) => page.getByRole("tab", { name });
        await tab("Work").focus();
        await page.keyboard.press("ArrowRight");
        await expect(tab("Academic")).toBeFocused();
        await expect(tab("Academic")).toHaveAttribute("aria-selected", "true");
        await page.keyboard.press("ArrowRight");
        await page.keyboard.press("ArrowRight");
        await expect(tab("Work")).toBeFocused(); // wraps around
        await page.keyboard.press("ArrowLeft");
        await expect(tab("Freelance")).toBeFocused();
        await page.keyboard.press("Home");
        await expect(tab("Work")).toHaveAttribute("aria-selected", "true");
        await page.keyboard.press("End");
        await expect(tab("Freelance")).toHaveAttribute("aria-selected", "true");
        await expect(page.locator("#panel-freelance").getByRole("link", { name: "View on Upwork ↗" })).toBeVisible();
        // Only the selected tab is in the Tab order.
        await expect(page.locator('[role="tab"][tabindex="0"]')).toHaveCount(1);
    });

    test("work shows three entries, current role first, SubicBayNews hidden", async ({ page }) => {
        const entries = page.locator("#panel-work > ol > li");
        await expect(entries).toHaveCount(3);
        await expect(entries.first()).toContainText("Software Engineer · Angkas ↗");
        await expect(page.locator("#panel-work")).not.toContainText("SubicBayNews");
    });
});

test.describe("featured projects", () => {
    test("three cards and a link to the archive with its count", async ({ page }) => {
        await page.goto("/");
        await expect(page.locator("#projects article")).toHaveCount(3);
        await expect(page.locator("#projects article").first()).toContainText("Project 01");
        const viewAll = page.getByRole("link", { name: /^View all \d+ projects →$/ });
        await expect(viewAll).toHaveAttribute("href", "/projects");
        await viewAll.click();
        await expect(page).toHaveURL(/\/projects$/);
    });

    test("a card's gallery opens the lightbox; arrows wrap, Escape closes and returns focus", async ({ page }) => {
        await page.goto("/");
        const opener = page.getByRole("button", { name: "Open the Gentoo gallery" });
        await opener.click();
        const viewer = page.getByRole("dialog", { name: "Image viewer" });
        await expect(viewer).toBeVisible();
        await expect(viewer).toHaveAttribute("aria-modal", "true");
        await expect(viewer.getByRole("button", { name: "Close" })).toBeFocused();
        await expect(viewer).toContainText("01 / 03 · Gentoo");
        await expect(page.locator("html")).toHaveCSS("overflow", "hidden");

        await page.keyboard.press("ArrowLeft");
        await expect(viewer).toContainText("03 / 03");
        await expect(viewer.getByRole("button", { name: "Show image 3" })).toHaveAttribute("aria-current", "true");
        await page.keyboard.press("ArrowRight");
        await expect(viewer).toContainText("01 / 03");
        await viewer.getByRole("button", { name: "Next image" }).click();
        await expect(viewer).toContainText("02 / 03");
        await expect(viewer.getByRole("img")).toHaveAttribute("alt", "Gentoo screenshot 2 of 3");
        await viewer.getByRole("button", { name: "Show image 3" }).click();
        await expect(viewer).toContainText("03 / 03");

        await page.keyboard.press("Escape");
        await expect(viewer).toHaveCount(0);
        await expect(opener).toBeFocused();
        await expect(page.locator("html")).not.toHaveCSS("overflow", "hidden");
    });

    test("the lightbox keeps Tab inside and closes from ✕ or the dark area", async ({ page }) => {
        await page.goto("/");
        const opener = page.getByRole("button", { name: "Open the Tictactoe gallery" });
        await opener.click();
        const viewer = page.getByRole("dialog", { name: "Image viewer" });
        const close = viewer.getByRole("button", { name: "Close" });
        await expect(close).toBeFocused();
        for (let i = 0; i < 12; i++) {
            await page.keyboard.press("Tab");
            expect(await viewer.evaluate((el) => el.contains(document.activeElement))).toBe(true);
        }
        await page.keyboard.press("Shift+Tab");
        expect(await viewer.evaluate((el) => el.contains(document.activeElement))).toBe(true);

        await close.click();
        await expect(viewer).toHaveCount(0);
        await expect(opener).toBeFocused();

        await opener.click();
        await expect(viewer).toBeVisible();
        await page.mouse.click(4, 4);
        await expect(viewer).toHaveCount(0);
    });
});

test.describe("/projects archive", () => {
    test.beforeEach(async ({ page }) => {
        await page.goto("/projects");
        await page.waitForLoadState("networkidle");
    });

    type Page = import("@playwright/test").Page;
    const cards = (page: Page) => page.locator("main article");
    /** The count line: "Showing X of N" in the rail, "X / N" in the mobile toolbar. */
    const count = (page: Page, shown: number) =>
        page
            .locator("p:visible")
            .filter({ hasText: new RegExp(`^\\s*(Showing ${shown} of 18|${shown} / 18 projects shown)\\s*$`) });

    /** Clicks a filter option's label (the checkbox itself is visually hidden). */
    const option = (page: Page, name: string) =>
        page.locator("label:visible").filter({ has: page.getByRole("checkbox", { name, exact: true }) });

    /** Below 900px the filters sit in a panel behind the toolbar's "Filters +" button. */
    async function openFilters(page: Page) {
        const toggle = page.getByRole("button", { name: /^Filters [+−]/ });
        if (await toggle.isVisible()) {
            await toggle.click();
            await expect(toggle).toHaveAttribute("aria-expanded", "true");
        }
    }

    test("header shows the title, the visible count and the intro", async ({ page }) => {
        await expect(page.getByRole("heading", { level: 1 })).toHaveText("Projects archive");
        await expect(page.locator("header")).toContainText("[18]");
        await expect(page.locator("header")).toContainText(
            "Here are some of the projects I've been working on since I learned how to code.",
        );
        await expect(page.getByText("Subic Bay News")).toHaveCount(0);
    });

    test("filters show projects matching any checked option", async ({ page }) => {
        await expect(cards(page)).toHaveCount(18);
        await expect(count(page, 18)).toBeVisible();
        await openFilters(page);
        const golang = page.getByRole("checkbox", { name: "Golang", exact: true });
        await option(page, "Golang").click();
        await expect(golang).toBeChecked();
        await expect(cards(page)).toHaveCount(4);
        await option(page, "Java").click();
        await expect(cards(page)).toHaveCount(10);
        await expect(count(page, 10)).toBeVisible();
        await expect(cards(page).first()).toContainText("01");
        // Keyboard: Space toggles a focused checkbox.
        await golang.focus();
        await page.keyboard.press("Space");
        await expect(golang).not.toBeChecked();
        await expect(cards(page)).toHaveCount(6);
        await page.getByRole("button", { name: /^Clear( filters)?$/ }).click();
        await expect(cards(page)).toHaveCount(18);
        await expect(page.getByRole("checkbox", { checked: true })).toHaveCount(0);
    });

    test("the mobile filter button shows how many filters are on", async ({ page, viewport }) => {
        test.skip((viewport?.width ?? 0) >= 900, "the toolbar is for widths below 900px");
        const toggle = page.getByRole("button", { name: /^Filters [+−]/ });
        await expect(toggle).toHaveText("Filters +");
        await toggle.click();
        await option(page, "Golang").click();
        await option(page, "Research").click();
        await expect(toggle).toHaveText("Filters − (2)");
        await toggle.click();
        await expect(option(page, "Golang")).toHaveCount(0);
        await expect(toggle).toHaveText("Filters + (2)");
    });

    test("cards expand and collapse, one at a time and all at once", async ({ page }) => {
        const first = page.getByRole("button", { name: /^01 Point of Sale System for Brew Coffee/ });
        await expect(first).toHaveAttribute("aria-expanded", "true");
        // expandAllByDefault: every card starts open.
        await expect(page.locator('main button[aria-expanded="false"]')).toHaveCount(0);
        const toggleAll = page.getByRole("button", { name: /^(Expand|Collapse) all$/ }).locator("visible=true");
        await expect(toggleAll).toHaveText("Collapse all");
        await first.click();
        await expect(first).toHaveAttribute("aria-expanded", "false");
        await expect(toggleAll).toHaveText("Expand all");
        await toggleAll.click();
        await expect(page.locator('main button[aria-expanded="false"]')).toHaveCount(0);
        await expect(toggleAll).toHaveText("Collapse all");
        await toggleAll.click();
        await expect(page.locator('main button[aria-expanded="true"]')).toHaveCount(0);
        // Keyboard: Enter toggles a card.
        await first.focus();
        await page.keyboard.press("Enter");
        await expect(first).toHaveAttribute("aria-expanded", "true");
        await expect(cards(page).first()).toContainText("point of sale system for a small coffee shop");
    });

    test("open cards link to GitHub and the live site or paper", async ({ page }) => {
        const paper = cards(page).filter({ hasText: "Detection and Categorization of Hateful Speech" });
        await expect(paper.getByRole("link", { name: "Paper ↗" })).toHaveAttribute("target", "_blank");
        const tictactoe = cards(page).filter({ hasText: "Tictactoe" });
        await expect(tictactoe.getByRole("link", { name: "GitHub ↗" })).toBeVisible();
        await expect(tictactoe.getByRole("link", { name: "Live site ↗" })).toBeVisible();
    });

    test("a thumbnail opens the lightbox at that image and focus returns to it", async ({ page }) => {
        const thumb = page.getByRole("button", { name: "Open Point of Sale System for Brew Coffee image 3" });
        await thumb.click();
        const viewer = page.getByRole("dialog", { name: "Image viewer" });
        await expect(viewer).toContainText("03 / 04 · Point of Sale System for Brew Coffee");
        await page.keyboard.press("ArrowRight");
        await expect(viewer).toContainText("04 / 04");
        await page.keyboard.press("ArrowRight");
        await expect(viewer).toContainText("01 / 04");
        await page.keyboard.press("Escape");
        await expect(viewer).toHaveCount(0);
        await expect(thumb).toBeFocused();
    });

    test("back button goes home", async ({ page }) => {
        await page.getByRole("link", { name: "← Home" }).click();
        await expect(page).toHaveURL(/\/$/);
    });
});
