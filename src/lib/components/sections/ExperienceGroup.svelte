<script lang="ts">
    import Experience from "$lib/components/Experience.svelte";
    import { visibleItems } from "$lib/content/visibleItems";
    import type { TimelineItem } from "$lib/types";

    interface Props {
        /** Shown beside the list on wide screens and above it on narrow ones. */
        label: string;
        items: TimelineItem[];
    }

    let { label, items }: Props = $props();
</script>

<div class="border-l border-gray-400 pl-4 sm:flex sm:flex-row sm:border-none sm:pl-0">
    <div class="inline-flex whitespace-nowrap mb-2 sm:w-28 sm:whitespace-normal sm:text-right sm:pr-4 sm:mt-2">
        <span class="overflow-auto text-xs font-semibold sm:w-28">{label}</span>
    </div>
    <ol class="flex flex-col gap-4 sm:border-l sm:border-gray-400 sm:pl-4">
        {#each visibleItems(items) as item}
            <Experience title={item["title"]} descriptions={item.bullets} link={item["link"]} />
        {/each}
    </ol>
</div>
