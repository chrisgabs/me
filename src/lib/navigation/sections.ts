import config from "$lib/content/main-page/sections.json";
import { visibleItems, type Hideable } from "$lib/content/visibleItems";

/** Every section the main page can render; each id has a component in `src/routes/+page.svelte`. */
export const SECTION_IDS = ["about", "work", "projects", "writing"] as const;

export type SectionId = (typeof SECTION_IDS)[number];

/** One entry of `content/main-page/sections.json`. */
export interface SectionConfig extends Hideable {
    id: string;
    /** Text in the sidebar and mobile navs. */
    navLabel: string;
    /** Text of the "[01] HEADING" header above the section. */
    heading: string;
}

export interface Section {
    id: SectionId;
    navLabel: string;
    heading: string;
    /** Two-digit position among the visible sections, e.g. "01". */
    number: string;
}

function isSectionId(id: string): id is SectionId {
    return (SECTION_IDS as readonly string[]).includes(id);
}

/**
 * The visible sections in config order, numbered from 01. Throws on an unknown or repeated id,
 * so a typo in the JSON fails the build instead of dropping a section.
 */
export function buildSections(entries: readonly SectionConfig[]): Section[] {
    const seen = new Set<string>();
    for (const { id } of entries) {
        if (!isSectionId(id)) throw new Error(`sections.json: unknown section id "${id}"`);
        if (seen.has(id)) throw new Error(`sections.json: section "${id}" is listed twice`);
        seen.add(id);
    }
    return visibleItems(entries).map(({ id, navLabel, heading }, index) => ({
        id: id as SectionId,
        navLabel,
        heading,
        number: String(index + 1).padStart(2, "0"),
    }));
}

/** The main page's sections, in page order. The page, both navs and the scroll-spy use this list. */
export const SECTIONS = buildSections(config.sections);
