import { expect, test, type Page } from "@playwright/test";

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

for (const path of ["/", "/projects"]) {
    test(`${path} loads without console errors`, async ({ page }) => {
        const errors = collectErrors(page);
        const response = await page.goto(path, { waitUntil: "load" });
        expect(response?.status()).toBe(200);
        await page.waitForLoadState("networkidle");
        expect(errors).toEqual([]);
    });
}

test.describe("home page navigation", () => {
    const sections = [
        { label: "About", id: "about" },
        { label: "Experience", id: "work" },
        { label: "Projects", id: "projects" },
        { label: "Writing", id: "writing" },
    ];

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

    test("About is active on load", async ({ page }) => {
        await expectActive(page, "about");
    });

    for (const { label, id } of sections) {
        test(`nav "${label}" scrolls to #${id} and highlights it at once`, async ({ page }) => {
            await sectionNav(page).getByRole("link", { name: label }).click();
            await expectActive(page, id);
            await expect(page.locator(`#${id}`)).toBeInViewport();
        });
    }

    for (const { id } of sections.slice(0, 3)) {
        test(`scroll-spy highlights #${id} once its top passes a third of the viewport`, async ({ page }) => {
            await page.evaluate((id) => {
                const top = document.getElementById(id)!.getBoundingClientRect().top + scrollY;
                scrollTo({ top: top - innerHeight / 3 + 2, behavior: "instant" });
            }, id);
            await expectActive(page, id);
        });
    }

    test("Writing is active at the bottom of the page", async ({ page }) => {
        await page.evaluate(() => scrollTo({ top: document.scrollingElement!.scrollHeight, behavior: "instant" }));
        await expectActive(page, "writing");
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

    const rows = (page: import("@playwright/test").Page) => page.locator("main > ul > li");

    async function openFilters(page: import("@playwright/test").Page) {
        const toggle = page.getByRole("button", { name: /^Filters \(\d+\)/ });
        if (await toggle.isVisible()) {
            await toggle.click();
            await expect(toggle).toHaveAttribute("aria-expanded", "true");
        }
    }

    test("filters show projects matching any selected option", async ({ page }) => {
        await expect(rows(page)).toHaveCount(18);
        await expect(page.getByText("Showing 18 of 18")).toBeVisible();
        await openFilters(page);
        const golang = page.getByRole("button", { name: "Golang", exact: true });
        await golang.click();
        await expect(golang).toHaveAttribute("aria-pressed", "true");
        await expect(rows(page)).toHaveCount(4);
        await page.getByRole("button", { name: "Java", exact: true }).click();
        await expect(rows(page)).toHaveCount(10);
        await expect(page.getByText("Showing 10 of 18")).toBeVisible();
        await golang.click();
        await expect(golang).toHaveAttribute("aria-pressed", "false");
        await expect(rows(page)).toHaveCount(6);
        await page.getByRole("button", { name: "Clear filters" }).click();
        await expect(rows(page)).toHaveCount(18);
        await expect(page.getByRole("button", { name: "Clear filters" })).toBeDisabled();
    });

    test("rows expand and collapse, one at a time and all at once", async ({ page }) => {
        const first = rows(page)
            .first()
            .getByRole("button", { name: "Point of Sale System for Brew Coffee", exact: true });
        await expect(first).toHaveAttribute("aria-expanded", "true");
        await first.click();
        await expect(first).toHaveAttribute("aria-expanded", "false");
        await expect(page.getByRole("button", { name: "Expand all" })).toBeVisible();
        await page.getByRole("button", { name: "Expand all" }).click();
        await expect(first).toHaveAttribute("aria-expanded", "true");
        await page.getByRole("button", { name: "Collapse all" }).click();
        await expect(page.locator('main [aria-expanded="true"]')).toHaveCount(0);
        // Keyboard: Enter toggles a row.
        await first.focus();
        await page.keyboard.press("Enter");
        await expect(first).toHaveAttribute("aria-expanded", "true");
        await expect(
            rows(page)
                .first()
                .getByRole("link", { name: /on GitHub|live demo/ }),
        ).toHaveCount(0);
        await expect(rows(page).first()).toContainText("point of sale system for a small coffee shop");
    });

    test("back link goes home", async ({ page }) => {
        await page.getByRole("link", { name: "← cbayquen.com" }).click();
        await expect(page).toHaveURL(/\/$/);
    });
});
