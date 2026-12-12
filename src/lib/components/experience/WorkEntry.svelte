<script lang="ts">
    import type { Snippet } from "svelte";
    import Tag from "$lib/components/blueprint/Tag.svelte";
    import BulletList from "$lib/components/experience/BulletList.svelte";
    import TimelineNode from "$lib/components/experience/TimelineNode.svelte";
    import type { WorkItem } from "$lib/types";

    let { item, art }: { item: WorkItem; art?: Snippet } = $props();
</script>

<!-- isolate: the line-art layer (z-index -1) stays behind this entry's text only. -->
<li class="relative isolate pl-7">
    {@render art?.()}
    <TimelineNode current={item.end === "Present"} />
    <p class="font-mono text-[12px] font-normal leading-[normal] text-subtle">
        {item.start} — {item.end}{item.location ? ` · ${item.location}` : ""}
    </p>
    <h3 class="mt-[6px] text-[21px] font-semibold leading-[1.25]">
        {item.role} ·
        <a href={item.url} target="_blank" rel="noopener noreferrer" class="text-accent">{item.company} ↗</a>
    </h3>
    <BulletList items={item.bullets} />
    <ul class="flex flex-wrap gap-[6px]" aria-label="Technologies">
        {#each item.tags as tag (tag)}
            <li class="flex"><Tag>{tag}</Tag></li>
        {/each}
    </ul>
</li>
