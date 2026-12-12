import adapter from "@sveltejs/adapter-vercel";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

/** @type {import('@sveltejs/kit').Config} */
const config = {
    // Consult https://kit.svelte.dev/docs/integrations#preprocessors
    // for more information about preprocessors
    preprocess: [vitePreprocess({})],

    kit: {
        // The site deploys on Vercel. On Vercel the runtime follows the project's Node.js setting.
        // Locally, adapter-vercel derives the runtime from the local Node version and rejects odd
        // majors (e.g. Node 25), so local builds name one explicitly.
        adapter: adapter({ runtime: process.env.VERCEL ? undefined : "nodejs24.x" }),
        alias: {
            $lib: "./src/lib",
        },
        prerender: {
            // /writing/[slug] is prerendered from the visible posts; while every post is hidden it has
            // no pages at all, which is expected. Any other unseen route still fails the build.
            handleUnseenRoutes: ({ routes, message }) => {
                if (routes.every((route) => route === "/writing/[slug]")) return;
                throw new Error(message);
            },
        },
    },
};

export default config;
