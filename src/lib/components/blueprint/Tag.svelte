<script lang="ts">
    import type { Snippet } from "svelte";

    let { children }: { children: Snippet } = $props();
</script>

<span class="border border-line bg-surface px-2 py-[3px] font-mono text-[12px] font-normal leading-[normal] text-copy">
    {@render children()}
</span>
