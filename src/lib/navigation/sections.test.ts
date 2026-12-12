import { describe, expect, it } from "vitest";
import config from "$lib/content/main-page/sections.json";
import { buildSections, SECTION_IDS } from "./sections";

const entry = (id: string, hidden?: boolean) => ({ id, navLabel: id, heading: id, hidden });

describe("buildSections", () => {
    it("keeps the config order and numbers from 01", () => {
        const sections = buildSections([entry("writing"), entry("about"), entry("work")]);
        expect(sections.map((section) => [section.id, section.number])).toEqual([
            ["writing", "01"],
            ["about", "02"],
            ["work", "03"],
        ]);
    });

    it("drops hidden sections and numbers the rest without gaps", () => {
        const sections = buildSections([entry("about"), entry("work", true), entry("projects")]);
        expect(sections.map((section) => [section.id, section.number])).toEqual([
            ["about", "01"],
            ["projects", "02"],
        ]);
    });

    it("rejects an unknown id", () => {
        expect(() => buildSections([entry("blog")])).toThrow(/unknown section id "blog"/);
    });

    it("rejects a repeated id, even when one copy is hidden", () => {
        expect(() => buildSections([entry("about"), entry("about", true)])).toThrow(/listed twice/);
    });
});

describe("sections.json", () => {
    it("is valid and lists only known sections", () => {
        expect(() => buildSections(config.sections)).not.toThrow();
        for (const section of config.sections) expect(SECTION_IDS).toContain(section.id);
    });

    it("gives every section a nav label and a heading", () => {
        for (const section of config.sections) {
            expect(section.navLabel.trim(), section.id).not.toBe("");
            expect(section.heading.trim(), section.id).not.toBe("");
        }
    });
});
