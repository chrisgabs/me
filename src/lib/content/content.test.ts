// Checks the content JSON against the shapes the page expects (JSON imports are typed loosely,
// so these tests catch a missing field or a typo in a value such as "art").
import { describe, expect, it } from "vitest";
import academic from "./main-page/academic-experience/data.json";
import freelance from "./main-page/freelance-experience/data.json";
import featured from "./main-page/projects-showcase/data.json";
import archive from "./projects-archive/data.json";
import work from "./main-page/work-experience/data.json";
import { visibleItems } from "./visibleItems";
import type { AcademicExperience, ArchiveProject, TimelineItem, WorkItem } from "$lib/types";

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
            if (item.artOpacity !== undefined) {
                expect(item.art, `${item.company}: artOpacity without art`).toBeDefined();
                expect(item.artOpacity, `${item.company}.artOpacity`).toBeGreaterThanOrEqual(0);
                expect(item.artOpacity, `${item.company}.artOpacity`).toBeLessThanOrEqual(1);
            }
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

describe("academic and freelance data", () => {
    const groups: Record<string, TimelineItem[]> = {
        academicAchievements: (academic as AcademicExperience).academicAchievements,
        researchWork: (academic as AcademicExperience).researchWork,
        freelance: freelance as TimelineItem[],
    };

    it("has a title, year, bullets, link and link label on every item", () => {
        for (const [group, items] of Object.entries(groups)) {
            expect(items.length, group).toBeGreaterThan(0);
            for (const item of items) {
                for (const key of ["title", "year", "link", "linkLabel"] as const) {
                    expect(typeof item[key], `${group}: ${item.title}.${key}`).toBe("string");
                }
                expect(item.bullets.length).toBeGreaterThan(0);
                expect(item.title, "the year is a separate field").not.toMatch(/\(\d{4}\)|achieved in/);
                expect(item.year).toMatch(/^\d{4}( — \d{4})?$/);
            }
        }
    });
});

describe("project data", () => {
    it("featured projects have a title, description, tags and images", () => {
        for (const project of featured) {
            expect(project.title).toBeTruthy();
            expect(project.description.length, project.title).toBeLessThan(120);
            expect(project.tags.length).toBeGreaterThan(0);
            expect(project.images.length).toBeGreaterThan(0);
        }
    });

    it("sets expandAllByDefault to a boolean", () => {
        expect(typeof archive.expandAllByDefault).toBe("boolean");
    });

    it("archive projects carry no filter state", () => {
        for (const project of [...archive.data, ...archive.inProgress]) {
            expect(project, "filter state belongs to the page").not.toHaveProperty("visible");
            expect(Array.isArray(project.filterTags), project.title).toBe(true);
        }
    });

    it("the archive hides Subic Bay News and shows 18 projects", () => {
        const subic = archive.data.find((project) => project.title === "Subic Bay News");
        expect(subic).toHaveProperty("hidden", true);
        expect(visibleItems<ArchiveProject>(archive.data)).toHaveLength(18);
    });
});
