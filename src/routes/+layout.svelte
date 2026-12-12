<script>
    import { inject } from "@vercel/analytics";
    import { dev } from "$app/environment";
    // Self-hosted fonts (font-display: swap). Each file covers all subsets via unicode-range,
    // so the browser only downloads the subsets a page uses.
    import "@fontsource/space-grotesk/400.css";
    import "@fontsource/space-grotesk/500.css";
    import "@fontsource/space-grotesk/600.css";
    import "@fontsource/space-grotesk/700.css";
    import "@fontsource/ibm-plex-mono/400.css";
    import "@fontsource/ibm-plex-mono/500.css";
    import "../app.css";
    /**
     * @typedef {Object} Props
     * @property {import('svelte').Snippet} [children]
     */

    /** @type {Props} */
    let { children } = $props();

    inject({ mode: dev ? "development" : "production" });
</script>

{@render children?.()}
