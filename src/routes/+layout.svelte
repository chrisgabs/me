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
    import Lightbox from "$lib/components/Lightbox.svelte";
    import { lightbox } from "$lib/components/lightbox/lightbox.svelte";
    /**
     * @typedef {Object} Props
     * @property {import('svelte').Snippet} [children]
     */

    /** @type {Props} */
    let { children } = $props();

    inject({ mode: dev ? "development" : "production" });
</script>

{@render children?.()}

<!-- The one shared image lightbox, opened from project cards and archive thumbnails. -->
{#if lightbox.isOpen}
    <Lightbox
        images={lightbox.images}
        title={lightbox.title}
        bind:index={lightbox.index}
        onclose={() => lightbox.close()}
    />
{/if}
