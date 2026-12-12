import { expect, test } from "@playwright/test";

// Full-page screenshots of each route at every viewport project (mobile, tablet, desktop).
// Retake the baseline with `npm run test:screens:update`; compare with `npm run test:screens`.
const pages = [
    { name: "home", path: "/" },
    { name: "projects", path: "/projects" },
];

for (const { name, path } of pages) {
    test(`screenshot ${name}`, async ({ page }) => {
        await page.goto(path, { waitUntil: "load" });
        await page.evaluate(() => document.fonts.ready);
        await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
    });
}
