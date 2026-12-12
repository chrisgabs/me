<!-- Academic, research and freelance entries: year, title, bullets and one link button. -->
<script lang="ts">
    import LinkButton from "$lib/components/blueprint/LinkButton.svelte";
    import BulletList from "$lib/components/experience/BulletList.svelte";
    import TimelineNode from "$lib/components/experience/TimelineNode.svelte";
    import type { TimelineItem } from "$lib/types";

    /** h4 inside a labelled group (under its h3), h3 otherwise. */
    let { item, heading = "h3" }: { item: TimelineItem; heading?: "h3" | "h4" } = $props();
</script>

<li class="relative pl-7">
    <TimelineNode />
    <p class="font-mono text-[12px] font-normal leading-[normal] text-subtle">{item.year}</p>
    <svelte:element this={heading} class="mt-[6px] max-w-[700px] text-[20px] font-semibold leading-[1.3]">
        {item.title}
    </svelte:element>
    <BulletList items={item.bullets} />
    <LinkButton href={item.link}>{item.linkLabel} ↗</LinkButton>
</li>
