// The writing loader's rules, kept free of file and environment access so they can be unit tested.
import matter from "gray-matter";
import { validateFrontMatter, FrontMatterError } from "./frontMatter";
import { readingMinutes } from "./readingTime";
import type { AdjacentPosts, PostSummary } from "./types";

export interface SourcePost extends PostSummary {
    /** The Markdown body, without front matter. */
    body: string;
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** "src/lib/content/writing/redis-zset.md" → "redis-zset". */
export function slugFromPath(path: string): string {
    return path.split("/").pop()!.replace(/\.md$/, "");
}

/** Parses one file; throws a FrontMatterError naming the file when it is not usable. */
export function parsePost(path: string, raw: string): SourcePost {
    const slug = slugFromPath(path);
    if (!SLUG.test(slug)) throw new FrontMatterError(path, "the file name must be kebab-case, e.g. my-post.md");
    // gray-matter caches by content; pass an options object so every call parses afresh.
    const { data, content } = matter(raw, {});
    const meta = validateFrontMatter(data, path);
    return { ...meta, slug, readingMinutes: readingMinutes(content), body: content };
}

/** Newest first; posts on the same date by title. */
export function sortPosts<T extends { date: string; title: string }>(posts: T[]): T[] {
    return [...posts].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title));
}

/**
 * Every post from a map of path → raw file, sorted, without hidden ones unless asked. Errors in any
 * file stop the build.
 */
export function loadPosts(files: Record<string, string>, { includeHidden = false } = {}): SourcePost[] {
    const posts = Object.entries(files).map(([path, raw]) => parsePost(path, raw));
    return sortPosts(posts.filter((post) => includeHidden || !post.hidden));
}

/** Drops the body (cards and lists need only the summary). */
export function toSummary(post: SourcePost): PostSummary {
    const summary: Partial<SourcePost> = { ...post };
    delete summary.body;
    return summary as PostSummary;
}

/** The older (previous) and newer (next) neighbours of a post in a newest-first list. */
export function adjacentPosts(posts: PostSummary[], slug: string): AdjacentPosts {
    const index = posts.findIndex((post) => post.slug === slug);
    if (index === -1) return { previous: null, next: null };
    return { previous: posts[index + 1] ?? null, next: posts[index - 1] ?? null };
}

/** Every tag used by the given posts, in order of first appearance (newest post first). */
export function postTags(posts: PostSummary[]): string[] {
    return [...new Set(posts.flatMap((post) => post.tags))];
}
