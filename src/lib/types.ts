// Shapes of the content JSON files in src/lib/content/main-page/.
// Annotating the JSON imports with these types makes svelte-check flag any drift in the data.

/** An item in work-experience/data.json */
export interface WorkEntry {
    date: string;
    title: string;
    company: string;
    companyWebsite: string;
    description: string;
    tags: string[];
    /** Unused by the page, which computes "last" from the list index. */
    lastElement: boolean;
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
