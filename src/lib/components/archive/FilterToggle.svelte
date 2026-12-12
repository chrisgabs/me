<!-- A tag-styled toggle button for one filter; filled accent while on. -->
<script lang="ts">
    import { cn } from "$lib/utils";

    let { label, pressed, onclick }: { label: string; pressed: boolean; onclick: () => void } = $props();
</script>

<button
    type="button"
    aria-pressed={pressed}
    {onclick}
    class={cn(
        "border px-2 py-[3px] font-mono text-[12px] font-normal leading-[normal] transition-[color,border-color,background-color] duration-150 ease-[ease]",
        pressed
            ? "border-accent bg-accent text-accent-foreground"
            : "border-line bg-surface text-copy hover:border-accent hover:text-accent",
    )}
>
    {label}
</button>
