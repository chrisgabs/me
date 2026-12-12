import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Accessibility scan (WCAG 2.x A and AA rules plus axe best practices) of each page and its main
// interactive states. Fails on serious or critical violations; minor and moderate ones are printed.

async function scan(page: Page, label: string) {
    const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        .analyze();
    for (const v of results.violations) {
        console.log(`[${label}] ${v.impact} ${v.id}: ${v.help} (${v.nodes.length})`);
        for (const node of v.nodes.slice(0, 3)) console.log(`    ${node.target.join(" ")}`);
    }
    const blocking = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(
        blocking.map((v) => `${v.id} (${v.nodes.length})`),
        label,
    ).toEqual([]);
}

async function settle(page: Page) {
    await page.waitForLoadState("networkidle");
    // Let the avatar build-in and other entry transitions finish before measuring contrast.
    await page.waitForTimeout(1500);
}

test("home page", async ({ page }) => {
    await page.goto("/");
    await settle(page);
    await scan(page, "home");
    for (const tab of ["Academic", "Freelance"]) {
        await page.getByRole("tab", { name: tab }).click();
        await scan(page, `home, ${tab} tab`);
    }
});

test("home page menus and dialogs", async ({ page }) => {
    await page.goto("/");
    await settle(page);
    await page.locator("#email-trigger").click();
    await expect(page.getByRole("menu")).toBeVisible();
    // Let the menu's 150ms fade-in finish: a half-faded label fails the contrast check.
    await page.waitForTimeout(400);
    await scan(page, "email menu open");
    await page.keyboard.press("Escape");
    await page.getByRole("button", { name: "Open the Gentoo gallery" }).click();
    await expect(page.getByRole("dialog", { name: "Image viewer" })).toBeVisible();
    await page.waitForTimeout(400);
    await scan(page, "lightbox open");
});

test("projects archive", async ({ page }) => {
    await page.goto("/projects");
    await settle(page);
    await scan(page, "projects");
    const toggle = page.getByRole("button", { name: /^Filters [+−]/ });
    if (await toggle.isVisible()) await toggle.click();
    await page
        .locator("label:visible")
        .filter({ has: page.getByRole("checkbox", { name: "Python", exact: true }) })
        .click();
    await page.waitForTimeout(300);
    await scan(page, "projects, filtered");
    // Cards may already be open (expandAllByDefault); only press the button when it would open them.
    const toggleAll = page.getByRole("button", { name: /^(Expand|Collapse) all$/ }).locator("visible=true");
    if ((await toggleAll.innerText()) === "Expand all") await toggleAll.click();
    await page.waitForTimeout(300);
    await scan(page, "projects, all open");
    await page
        .getByRole("button", { name: /^Open .* image 1$/ })
        .first()
        .click();
    await expect(page.getByRole("dialog", { name: "Image viewer" })).toBeVisible();
    await page.waitForTimeout(400);
    await scan(page, "projects, lightbox open");
});
