// Shapes shared by the writing loader, the pipeline and the pages. Safe to import from client code.

/** Validated front matter of one post (REDESIGN_PLAN 2.7). */
export interface PostFrontMatter {
    title: string;
    /** One sentence; the standfirst on the post page and the text on cards. */
    description: string;
    /** YYYY-MM-DD. */
    date: string;
    tags: string[];
    hidden: boolean;
}

/** What lists and cards need: no rendered body. */
export interface PostSummary extends PostFrontMatter {
    /** The file name without .md. */
    slug: string;
    /** Minutes, rounded up, at least 1. */
    readingMinutes: number;
}

/** One entry of the "On this page" list. */
export interface TocItem {
    id: string;
    label: string;
    /** h3 entries, only when the post has more than eight h2 headings. */
    children: TocItem[];
}

export interface RenderedPost extends PostSummary {
    html: string;
    toc: TocItem[];
}

/** Older and newer neighbours of a post in the visible list. */
export interface AdjacentPosts {
    previous: PostSummary | null;
    next: PostSummary | null;
}
