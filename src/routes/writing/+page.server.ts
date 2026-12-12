// /writing lists the visible posts, prerendered at build time.
import { getPosts } from "$lib/writing/content.server";
import type { PageServerLoad } from "./$types";

export const prerender = true;

export const load: PageServerLoad = () => ({ posts: getPosts() });
