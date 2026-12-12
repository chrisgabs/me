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
    /** Set to true to keep the entry in the file but not show it. */
    hidden?: boolean;
}

/** An item in academic-experience/data.json and freelance-experience/data.json */
export interface ExperienceEntry {
    title: string;
    descriptions: string[];
    link: string;
}

/** academic-experience/data.json */
export interface AcademicExperience {
    academicAchievements: ExperienceEntry[];
    researchWork: ExperienceEntry[];
}

/** An item in projects-showcase/data.json */
export interface FeaturedProject {
    title: string;
    description: string;
    tags: string[];
    images: string[];
    /** Missing means the Project component's default (expandable). */
    galleryExpandable?: boolean;
    githubLink: string;
    liveLink: string;
}
