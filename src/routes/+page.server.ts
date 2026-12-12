// The home page is prerendered: the Writing section's cards come from the posts at build time.
import { getPosts } from "$lib/writing/content.server";
import type { PageServerLoad } from "./$types";

export const prerender = true;

export const load: PageServerLoad = () => ({ posts: getPosts() });
