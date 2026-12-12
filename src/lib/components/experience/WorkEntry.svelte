<script lang="ts">
    import Tag from "$lib/components/blueprint/Tag.svelte";
    import BulletList from "$lib/components/experience/BulletList.svelte";
    import TimelineNode from "$lib/components/experience/TimelineNode.svelte";
    import WorkArtLayer from "$lib/components/experience/work-art/WorkArtLayer.svelte";
    import type { WorkItem } from "$lib/types";

    let { item }: { item: WorkItem } = $props();
</script>

<!-- isolate: the line-art layer (z-index -1) stays behind this entry's text only. -->
<li class="relative isolate pl-7">
    {#if item.art}
        <WorkArtLayer art={item.art} opacity={item.artOpacity} />
    {/if}
    <TimelineNode current={item.end === "Present"} />
    <p class="font-mono text-[12px] font-normal leading-[normal] text-subtle">
        {item.start} — {item.end}{item.location ? ` · ${item.location}` : ""}
    </p>
    <h3 class="mt-[6px] text-[21px] font-semibold leading-[1.25]">
        {item.role} ·
        <!-- External company site: resolve() is only for routes in this app. -->
        <!-- eslint-disable svelte/no-navigation-without-resolve -->
        <a href={item.url} target="_blank" rel="noopener noreferrer" class="text-accent">
            {item.company} <span class="relative -top-[0.5em] text-[0.55em]">↗</span>
        </a>
        <!-- eslint-enable svelte/no-navigation-without-resolve -->
    </h3>
    <BulletList items={item.bullets} />
    <ul class="flex flex-wrap gap-[6px]" aria-label="Technologies">
        {#each item.tags as tag (tag)}
            <li class="flex"><Tag>{tag}</Tag></li>
        {/each}
    </ul>
</li>
