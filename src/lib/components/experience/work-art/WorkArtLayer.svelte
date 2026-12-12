<!--
    Line art behind a work entry, invisible at rest: a soft 110px spotlight around the pointer reveals
    it. The layer covers the whole entry, so the spotlight never meets a hard edge. Hidden at 760px and
    below, on touch devices and with reduced motion (it is decorative).
-->
<script lang="ts">
    import { spotlight } from "$lib/actions/spotlight";
    import type { WorkArt } from "$lib/types";
    import HexGridArt from "./HexGridArt.svelte";
    import PipelineArt from "./PipelineArt.svelte";
    import PlmTreeArt from "./PlmTreeArt.svelte";

    /** Default strength of the art; work-experience/data.json can set artOpacity per entry. */
    const DEFAULT_OPACITY = 0.55;

    let { art, opacity = DEFAULT_OPACITY }: { art: WorkArt; opacity?: number } = $props();
</script>

<div class="work-art" aria-hidden="true" style:opacity use:spotlight>
    {#if art === "hex"}
        <HexGridArt />
    {:else if art === "plm"}
        <PlmTreeArt />
    {:else if art === "pipeline"}
        <PipelineArt />
    {/if}
</div>

<style>
    .work-art {
        --mx: -999px;
        --my: -999px;
        --spotlight: radial-gradient(
            circle 110px at var(--mx) var(--my),
            #000 0%,
            rgba(0, 0, 0, 0.55) 45%,
            transparent 100%
        );
        position: absolute;
        inset: 0;
        z-index: -1;
        pointer-events: none;
        -webkit-mask-image: var(--spotlight);
        mask-image: var(--spotlight);
    }

    @media (max-width: 760px) {
        .work-art {
            display: none;
        }
    }
</style>
