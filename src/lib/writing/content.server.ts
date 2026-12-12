// Server-only entry to the posts in src/lib/content/writing (REDESIGN_PLAN 2.7). Pages call this from
// +page.server.ts during prerendering; nothing here reaches the browser.
//
// Hidden posts are left out unless the build sets VITE_SHOW_HIDDEN_POSTS=1 (local checks only; see
// docs/G2_NOTES.md). A normal build neither lists nor prerenders them.
import { existsSync } from "node:fs";
import { renderMarkdown } from "./markdown";
import { adjacentPosts, loadPosts, toSummary } from "./posts";
import type { AdjacentPosts, PostSummary, RenderedPost } from "./types";

const files = import.meta.glob<string>("/src/lib/content/writing/*.md", {
    query: "?raw",
    import: "default",
    eager: true,
});

export const SHOW_HIDDEN_POSTS = import.meta.env.VITE_SHOW_HIDDEN_POSTS === "1";

const posts = loadPosts(files, { includeHidden: SHOW_HIDDEN_POSTS });

/** Visible posts, newest first, without their bodies. */
export function getPosts(): PostSummary[] {
    return posts.map(toSummary);
}

/** A static file under static/ exists (a post's image, for instance). */
function assetExists(path: string): boolean {
    return existsSync(`static${path}`);
}

/** One visible post with its rendered body and "On this page" list, or undefined. */
export async function getPost(slug: string): Promise<RenderedPost | undefined> {
    const post = posts.find((candidate) => candidate.slug === slug);
    if (!post) return undefined;
    const { body, ...summary } = post;
    const { html, toc } = await renderMarkdown(body, { slug, assetExists });
    return { ...summary, html, toc };
}

/** The older and newer visible posts around a post. */
export function getAdjacent(slug: string): AdjacentPosts {
    return adjacentPosts(getPosts(), slug);
}
