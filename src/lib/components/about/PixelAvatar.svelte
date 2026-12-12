<!--
    Pixel avatar (replaces the photo). The first figure always comes from the name; clicking draws a
    new one. Filled cells build in from the centre, cells near the pointer glow, and two gray irises
    in the eye gaps follow the pointer. Reduced motion: no build-in, glow transitions or eye movement.
-->
<script lang="ts">
    import { untrack } from "svelte";
    import CornerMarks from "$lib/components/blueprint/CornerMarks.svelte";
    import { eyeTracking } from "$lib/actions/eyeTracking";
    import { AVATAR_SIZE, EYE_CELLS, generateAvatar, initialSeed } from "$lib/avatar/generate";

    type Props = {
        name?: string;
        /** Pick a different starting avatar for the same name. */
        salt?: number;
    };

    let { name = "Christian Bayquen", salt = 0 }: Props = $props();

    /** Cells within this distance (in cells) of the hovered one react. */
    const GLOW_RADIUS = 1.6;
    /** Build-in: wait before the first cell, then each cell waits 45ms per cell of distance from the centre. */
    const FIRST_BUILD_DELAY = 150;
    const REGENERATE_BUILD_DELAY = 60;
    const DELAY_PER_CELL = 45;
    /** The irises fade in this long after the build-in starts. */
    const IRIS_DELAY = 600;

    // name and salt only choose the starting avatar; later clicks replace the seed.
    let seed = $state(untrack(() => initialSeed(name, salt)));
    let buildDelay = $state(FIRST_BUILD_DELAY);
    let hovered: { x: number; y: number } | null = $state(null);

    const grid = $derived(generateAvatar(seed));
    const centre = (AVATAR_SIZE - 1) / 2;

    function isEye(y: number, x: number) {
        return EYE_CELLS.some(([row, col]) => row === y && col === x);
    }

    /** Which cell the pointer is over (one listener on the button for all 49 cells). */
    function onPointerOver(event: PointerEvent) {
        const cell = (event.target as HTMLElement).closest<HTMLElement>("[data-x]");
        if (cell) hovered = { x: Number(cell.dataset.x), y: Number(cell.dataset.y) };
    }

    function regenerate() {
        seed = Math.floor(Math.random() * 4294967296);
        buildDelay = REGENERATE_BUILD_DELAY;
    }

    function cellStyle(filled: boolean, x: number, y: number) {
        const distance = hovered ? Math.hypot(x - hovered.x, y - hovered.y) : Infinity;
        const near = distance <= GLOW_RADIUS;
        const delay = buildDelay + Math.round(Math.hypot(x - centre, y - centre) * DELAY_PER_CELL);
        if (filled) {
            return [
                "background: rgb(var(--accent))",
                `transform: scale(${near ? 1.12 : 1})`,
                `box-shadow: ${near ? "0 0 0 3px rgb(var(--accent) / 0.28)" : "none"}`,
                `animation-delay: ${delay}ms`,
            ].join("; ");
        }
        const tint = near ? `rgb(var(--accent) / ${Math.max(0.08, 0.26 - distance * 0.1)})` : "transparent";
        return `background: ${tint}`;
    }
</script>

<div class="relative">
    <CornerMarks />
    <button
        type="button"
        title="Click to regenerate"
        aria-label="Pixel avatar, click to generate a new one"
        class="block h-[196px] w-[196px] cursor-pointer border border-ink bg-surface p-[10px]"
        onclick={regenerate}
        onpointerover={onPointerOver}
        onpointerleave={() => (hovered = null)}
        use:eyeTracking
    >
        {#key seed}
            <span aria-hidden="true" class="grid h-full w-full grid-cols-7 gap-[3px]">
                {#each grid as row, y (y)}
                    {#each row as filled, x (x)}
                        <span
                            class="avatar-cell relative block aspect-square"
                            class:filled
                            style={cellStyle(filled, x, y)}
                            data-x={x}
                            data-y={y}
                        >
                            {#if isEye(y, x)}
                                <span
                                    data-iris
                                    class="avatar-iris absolute left-1/4 top-1/4 h-1/2 w-1/2 bg-iris"
                                    style="animation-delay: {buildDelay + IRIS_DELAY}ms"
                                ></span>
                            {/if}
                        </span>
                    {/each}
                {/each}
            </span>
        {/key}
    </button>
</div>

<style>
    .avatar-cell {
        transition:
            opacity 0.35s ease,
            transform 0.35s ease,
            background 0.18s ease,
            box-shadow 0.18s ease;
    }

    /* Build-in: filled cells scale up from 0.3 and fade in. "backwards" holds the start frame during
       the delay and then hands transform back to the inline style (so the glow can scale cells). */
    .avatar-cell.filled {
        animation: avatar-build 0.35s ease backwards;
    }

    .avatar-iris {
        opacity: 0.6;
        animation: avatar-iris 0.4s ease backwards;
    }

    @keyframes avatar-build {
        from {
            opacity: 0;
            transform: scale(0.3);
        }
    }

    @keyframes avatar-iris {
        from {
            opacity: 0;
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .avatar-cell,
        .avatar-cell.filled,
        .avatar-iris {
            animation: none;
            transition: none;
        }
    }
</style>
