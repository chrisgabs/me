import { describe, expect, it } from "vitest";
import archive from "$lib/content/projects-archive/data.json";
import { matchesFilters } from "./archiveFilter";
import type { ArchiveProject } from "$lib/types";
import { visibleItems } from "./visibleItems";

const projects = visibleItems<ArchiveProject>(archive.data);
const count = (...tags: string[]) => projects.filter((p) => matchesFilters(p, new Set(tags))).length;

describe("matchesFilters", () => {
    it("matches everything with no filters on", () => {
        expect(count()).toBe(projects.length);
    });

    it("matches any of the active tags", () => {
        const item = { filterTags: ["Golang", "SvelteKit"] };
        expect(matchesFilters(item, new Set(["Golang"]))).toBe(true);
        expect(matchesFilters(item, new Set(["Java", "SvelteKit"]))).toBe(true);
        expect(matchesFilters(item, new Set(["Java"]))).toBe(false);
    });

    it("gives the expected counts for the archive", () => {
        expect(count("Golang")).toBe(4);
        expect(count("Research")).toBe(3);
        // Union, not intersection: Golang (4) or Java (6), no project has both.
        expect(count("Golang", "Java")).toBe(10);
    });

    it("every filter option matches at least one project", () => {
        for (const option of [...archive.constants.languages, ...archive.constants.tags]) {
            expect(count(option), option).toBeGreaterThan(0);
        }
    });
});
