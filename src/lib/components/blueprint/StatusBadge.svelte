<!-- "Ready to connect" badge: green status square plus mono uppercase label. Static, not a control. -->
<script lang="ts">
    import { cn } from "$lib/utils";

    let { class: className }: { class?: string } = $props();
</script>

<div
    class={cn(
        "inline-flex items-center gap-2 border border-ink bg-surface px-[9px] py-[5px]",
        "font-mono text-[11px] font-medium uppercase leading-[normal] tracking-[.06em]",
        className,
    )}
>
    <span aria-hidden="true" class="h-[7px] w-[7px] bg-status"></span>Ready to connect
</div>
