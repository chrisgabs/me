import { defineConfig, devices } from "@playwright/test";

// VITE_SHOW_HIDDEN_POSTS=1 builds hidden posts too (tests/writing.spec.ts); that build gets its own
// port so it is never mistaken for, or reused as, the normal build.
const SHOW_HIDDEN_POSTS = process.env.VITE_SHOW_HIDDEN_POSTS === "1";
const PORT = SHOW_HIDDEN_POSTS ? 4174 : 4173;

export default defineConfig({
    testDir: "tests",
    // Baseline screenshots live in one flat, gitignored folder: <name>-<project>.png
    snapshotPathTemplate: "tests/screenshots/baseline/{arg}-{projectName}{ext}",
    fullyParallel: true,
    reporter: [["list"], ["html", { open: "never" }]],
    use: {
        baseURL: `http://localhost:${PORT}`,
        ...devices["Desktop Chrome"],
    },
    expect: {
        toHaveScreenshot: {
            animations: "disabled",
            caret: "hide",
            // STRICT=1 demands pixel-identical output (used for pure refactors);
            // otherwise absorb tiny font antialiasing differences between runs.
            ...(process.env.STRICT ? { maxDiffPixels: 0, threshold: 0 } : { maxDiffPixelRatio: 0.001 }),
        },
    },
    projects: [
        { name: "mobile", use: { viewport: { width: 390, height: 844 } } },
        { name: "tablet", use: { viewport: { width: 768, height: 1024 } } },
        { name: "laptop", use: { viewport: { width: 1024, height: 768 } } },
        { name: "desktop", use: { viewport: { width: 1280, height: 800 } } },
    ],
    // Tests run against the production build, not the dev server.
    webServer: {
        command: `npm run build && npm run preview -- --port ${PORT} --strictPort`,
        url: `http://localhost:${PORT}`,
        reuseExistingServer: true,
        timeout: 180_000,
    },
});
