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

test.describe("home page interactions", () => {
    const sections = [
        { label: "About", id: "about" },
        { label: "Work", id: "experience" },
        { label: "Projects", id: "projects" },
        { label: "Writing", id: "writing" },
    ];

    for (const { label, id } of sections) {
        test(`nav "${label}" scrolls to #${id}`, async ({ page }) => {
            await page.goto("/");
            // Start from the bottom so every target requires a real scroll.
            if (id === "about") await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
            await page.getByRole("button", { name: label, exact: true }).click();
            await expect(page.locator(`#${id}`)).toBeInViewport();
        });
    }

    test("email menu opens", async ({ page }) => {
        await page.goto("/");
        await page.locator("#email-trigger").click();
        await expect(page.locator("#email")).toHaveText("cbayquen.dev@gmail.com");
    });
});
