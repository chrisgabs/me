<!-- Angkas: H3-style hexagon grid with shaded demand clusters, a dashed route and driver dots.
     Decorative (aria-hidden); accent parts use currentColor. -->
<script lang="ts">
    import { hexGrid } from "./hexGrid";

    /** Shaded cells as [row, col, fill opacity]: demand clusters. */
    const CLUSTERS: [number, number, number][] = [
        [3, 8, 0.14],
        [3, 9, 0.14],
        [4, 7, 0.14],
        [4, 8, 0.3],
        [4, 9, 0.14],
        [5, 8, 0.14],
        [5, 9, 0.14],
        [6, 4, 0.14],
        [6, 5, 0.3],
        [6, 10, 0.14],
        [7, 5, 0.14],
        [7, 6, 0.14],
        [7, 10, 0.3],
        [7, 11, 0.14],
        [8, 10, 0.14],
    ];

    const cells = hexGrid({ radius: 26, rows: 14, cols: 13, originY: -39 }).map((cell) => ({
        ...cell,
        shade: CLUSTERS.find(([row, col]) => row === cell.row && col === cell.col)?.[2],
    }));
</script>

<svg
    viewBox="0 0 480 300"
    preserveAspectRatio="xMaxYMid meet"
    aria-hidden="true"
    class="absolute right-0 top-0 block aspect-[480/300] h-full w-auto overflow-visible text-accent"
>
    {#each cells as cell (cell.points)}
        <polygon
            points={cell.points}
            fill={cell.shade ? "currentColor" : "none"}
            fill-opacity={cell.shade}
            stroke="#94A3B8"
            stroke-width="1"
        />
    {/each}
    <polyline
        points="100,40 145,66 190,40 235,66 280,92 325,118 370,92 415,118"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-dasharray="4 4"
    />
    <circle cx="145" cy="66" r="3.5" fill="#0F172A" />
    <circle cx="325" cy="118" r="3.5" fill="#0F172A" />
    <circle cx="190" cy="210" r="3.5" fill="#0F172A" />
    <circle cx="415" cy="235" r="3.5" fill="#0F172A" />
    <circle cx="280" cy="92" r="3.5" fill="#0F172A" />
    <text x="448" y="286" text-anchor="end" font-family="IBM Plex Mono,monospace" font-size="10" fill="#55607A">
        H3 · hex grid
    </text>
</svg>
