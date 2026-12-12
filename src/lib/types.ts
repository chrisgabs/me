// Shapes of the content JSON files in src/lib/content/main-page/.
// Annotating the JSON imports with these types makes svelte-check flag any drift in the data.

/** Line art drawn behind a work entry: H3 hex grid, PLM tree, or CI/CD pipeline. */
export type WorkArt = "hex" | "plm" | "pipeline";

/** A bullet point; `children` are nested bullets. */
export interface Bullet {
    text: string;
    children?: string[];
}

/** An item in work-experience/data.json */
export interface WorkItem {
    company: string;
    url: string;
    role: string;
    /** e.g. "May 2024", or just "Jun" when the end has the same year. */
    start: string;
    /** e.g. "May 2024" or "Present" (the current role). */
    end: string;
    location?: string;
    bullets: Bullet[];
    tags: string[];
    /** Entries without art render without a background. */
    art?: WorkArt;
    /** Opacity of the art where the pointer reveals it, from 0 to 1 (default 0.55). */
    artOpacity?: number;
    /** Set to true to keep the entry in the file but not show it. */
    hidden?: boolean;
}

/** An item in academic-experience/data.json and freelance-experience/data.json */
export interface TimelineItem {
    title: string;
    /** Shown above the title, e.g. "2023" or "2022 — 2023". */
    year: string;
    bullets: string[];
    link: string;
    /** Text of the link button, e.g. "Paper". */
    linkLabel: string;
    /** Set to true to keep the entry in the file but not show it. */
    hidden?: boolean;
}

/** academic-experience/data.json */
export interface AcademicExperience {
    academicAchievements: TimelineItem[];
    researchWork: TimelineItem[];
}

/** An item in projects-showcase/data.json */
export interface FeaturedProject {
    title: string;
    description: string;
    tags: string[];
    images: string[];
    /** Missing means the Project component's default (expandable). */
    githubLink: string;
    /** Empty when there is no live demo; the card then says "Source". */
    liveLink: string;
    hidden?: boolean;
}

/** An item in projects-archive/data.json (data). Filter state lives in the /projects page, not here. */
export interface ArchiveProject {
    title: string;
    shortDescription: string;
    longDescription: string;
    tags: string[];
    /** Values from constants.languages and constants.tags that this project matches. */
    filterTags: string[];
    images: string[];
    githubLink: string;
    liveLink: string;
    /** Open when the page loads (until "Expand/Collapse all" is used). Ignored while the archive's
     *  top-level expandAllByDefault is true. */
    expandedByDefault?: boolean;
    hidden?: boolean;
}
