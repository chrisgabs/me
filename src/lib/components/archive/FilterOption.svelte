<!-- One filter: a real checkbox (visually hidden) drawn as the design's square box; the label turns accent
     on hover and the box takes the focus ring. "lg" is the mobile panel's 18px box. -->
<script lang="ts">
    import { cn } from "$lib/utils";

    type Props = {
        label: string;
        checked: boolean;
        onchange: () => void;
        size?: "md" | "lg";
        class?: string;
    };

    let { label, checked, onchange, size = "md", class: className }: Props = $props();
</script>

<label class={cn("group relative flex cursor-pointer items-center gap-[10px] text-[14px]", className)}>
    <input type="checkbox" {checked} {onchange} class="peer absolute h-0 w-0 opacity-0" />
    <span
        aria-hidden="true"
        class={cn(
            "inline-flex flex-none items-center justify-center border border-ink",
            "peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
            size === "lg" ? "h-[18px] w-[18px]" : "h-4 w-4",
            checked ? "bg-accent" : "bg-surface",
        )}
    >
        <span class={cn("bg-surface", size === "lg" ? "h-[7px] w-[7px]" : "h-[6px] w-[6px]", !checked && "opacity-0")}
        ></span>
    </span>
    <span class="group-hover:text-accent">{label}</span>
</label>
