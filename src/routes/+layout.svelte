<script>
    import { inject } from "@vercel/analytics";
    import { dev } from "$app/environment";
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
