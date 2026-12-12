<!-- A labelled group of timeline entries ("Academic achievements", "Research work"). -->
<script lang="ts">
    import Timeline from "$lib/components/experience/Timeline.svelte";
    import TimelineEntry from "$lib/components/experience/TimelineEntry.svelte";
    import type { TimelineItem } from "$lib/types";

    let { label, items }: { label: string; items: TimelineItem[] } = $props();
</script>

<div>
    <div class="mb-6 flex items-center gap-3">
        <h3 class="font-mono text-[11px] font-medium uppercase leading-[normal] tracking-[.08em] text-subtle">
            {label}
        </h3>
        <span aria-hidden="true" class="h-px flex-1 bg-line"></span>
    </div>
    <Timeline>
        {#each items as item (item.title)}
            <TimelineEntry {item} heading="h4" />
        {/each}
    </Timeline>
</div>
