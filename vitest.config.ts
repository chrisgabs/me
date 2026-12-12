import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Unit tests for plain TypeScript modules (src/**/*.test.ts). Browser tests live in tests/ (Playwright).
export default defineConfig({
    resolve: {
        alias: { $lib: fileURLToPath(new URL("./src/lib", import.meta.url)) },
    },
    test: {
        include: ["src/**/*.test.ts"],
        environment: "node",
    },
});
