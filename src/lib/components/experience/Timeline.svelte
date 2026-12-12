<!-- Vertical timeline: 1px ink rule on the left; entries hang their square nodes on it. -->
<script lang="ts">
    import type { Snippet } from "svelte";
    import { cn } from "$lib/utils";

    let { class: className, children }: { class?: string; children: Snippet } = $props();
</script>

<ol class={cn("ml-1 flex flex-col gap-9 border-l border-ink", className)}>
    {@render children()}
</ol>
