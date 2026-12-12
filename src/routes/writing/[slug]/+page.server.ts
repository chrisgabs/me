// One post, prerendered at build time. Only visible posts are listed in entries() and loadable, so a
// normal build never writes a page for a hidden post (see docs/G2_NOTES.md for the local override).
import { error } from "@sveltejs/kit";
import { getAdjacent, getPost, getPosts } from "$lib/writing/content.server";
import type { EntryGenerator, PageServerLoad } from "./$types";

export const prerender = true;

export const entries: EntryGenerator = () => getPosts().map((post) => ({ slug: post.slug }));

export const load: PageServerLoad = async ({ params }) => {
    const post = await getPost(params.slug);
    if (!post) error(404, "Post not found");
    return { post, adjacent: getAdjacent(params.slug) };
};
