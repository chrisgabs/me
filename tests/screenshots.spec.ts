import { expect, test, type Page } from "@playwright/test";

// Full-page screenshots of each route at every viewport project (mobile 390, tablet 768, laptop 1024,
// desktop 1280). Retake the baseline with `npm run test:screens:update`; compare with
// `npm run test:screens` (or `test:screens:strict` for pixel-exact).
const pages = [
    { name: "home", path: "/" },
    { name: "projects", path: "/projects" },
];

// Reduced motion keeps the page still: no avatar build-in, no video autoplay, no smooth scrolling.
test.use({ reducedMotion: "reduce" });

/** Load every image now (carousel slides parked off to the side never count as near the viewport),
 * scroll through the page, then wait for every image and video frame. */
async function loadAllMedia(page: Page) {
    await page.evaluate(async () => {
        document
            .querySelectorAll<HTMLImageElement>('img[loading="lazy"]')
            .forEach((image) => (image.loading = "eager"));
        for (let y = 0; y < document.documentElement.scrollHeight; y += window.innerHeight / 2) {
            window.scrollTo(0, y);
            await new Promise((resolve) => setTimeout(resolve, 50));
        }
        window.scrollTo(0, 0);
    });
    await page.waitForFunction(() => [...document.images].every((image) => image.complete && image.naturalWidth > 0));
    await page.waitForFunction(() => [...document.querySelectorAll("video")].every((video) => video.readyState >= 2));
}

for (const { name, path } of pages) {
    test(`screenshot ${name}`, async ({ page }) => {
        await page.goto(path, { waitUntil: "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        await loadAllMedia(page);
        // Decoded video frames differ slightly between runs, so videos are masked.
        await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true, mask: [page.locator("video")] });
    });
}
