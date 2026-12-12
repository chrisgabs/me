// Client-safe helpers for post lists (no Markdown or file access here).
import type { PostSummary } from "./types";

/** Every tag used by the given posts, in order of first appearance (newest post first). */
export function postTags(posts: PostSummary[]): string[] {
    return [...new Set(posts.flatMap((post) => post.tags))];
}
