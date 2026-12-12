// Checks the content JSON against the shapes the page expects (JSON imports are typed loosely,
// so these tests catch a missing field or a typo in a value such as "art").
import { describe, expect, it } from "vitest";
import work from "./main-page/work-experience/data.json";
import { visibleItems } from "./visibleItems";
import type { WorkItem } from "$lib/types";

const ART = ["hex", "plm", "pipeline"];

describe("work-experience/data.json", () => {
    const items = work as WorkItem[];

    it("has every required field on every entry", () => {
        for (const item of items) {
            for (const key of ["company", "url", "role", "start", "end"] as const) {
                expect(typeof item[key], `${item.company}.${key}`).toBe("string");
            }
            expect(item.bullets.length, item.company).toBeGreaterThan(0);
            for (const bullet of item.bullets) {
                expect(typeof bullet.text).toBe("string");
                for (const child of bullet.children ?? []) expect(typeof child).toBe("string");
            }
            expect(Array.isArray(item.tags)).toBe(true);
            if (item.art !== undefined) expect(ART).toContain(item.art);
            expect(item, "lastElement was replaced by the list index").not.toHaveProperty("lastElement");
        }
    });

    it("keeps SubicBayNews in the file but hides it", () => {
        expect(items.map((item) => item.company)).toContain("SubicBayNews");
        expect(visibleItems(items).map((item) => item.company)).toEqual(["Angkas", "Oracle", "Trend Micro"]);
    });

    it("marks only the current role as ending in Present", () => {
        expect(
            visibleItems(items)
                .filter((item) => item.end === "Present")
                .map((item) => item.company),
        ).toEqual(["Angkas"]);
    });
});
