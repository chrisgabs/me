<script lang="ts">
    import type { Snippet } from "svelte";
    import type { HTMLAnchorAttributes, HTMLButtonAttributes } from "svelte/elements";
    import { cn } from "$lib/utils";

    type Props = {
        /** Renders an <a> when set, otherwise a <button type="button">. */
        href?: string;
        /** "md": 6px/10px padding (sidebar, cards). "lg": 8px/12px (mobile header, "View all"). */
        size?: "md" | "lg";
        /** White fill. Off for buttons that sit on a white card. */
        surface?: boolean;
        class?: string;
        children: Snippet;
    } & Omit<HTMLAnchorAttributes & HTMLButtonAttributes, "class" | "children" | "href">;

    let { href, size = "md", surface = true, class: className, children, ...rest }: Props = $props();

    // External links open in a new tab.
    const external = $derived(!!href && /^https?:\/\//.test(href));

    const classes = $derived(
        cn(
            "inline-block border border-ink font-mono text-[12px] font-medium leading-[normal] text-ink",
            "transition-[color,border-color] duration-150 ease-[ease] hover:border-accent hover:text-accent",
            size === "lg" ? "px-3 py-2" : "px-[10px] py-[6px]",
            surface ? "bg-surface" : "bg-transparent",
            className,
        ),
    );
</script>

{#if href}
    <!-- Callers pass internal routes through resolve() from $app/paths; external and #hash links need none. -->
    <!-- eslint-disable svelte/no-navigation-without-resolve -->
    <a
        {href}
        class={classes}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        {...rest as HTMLAnchorAttributes}
    >
        {@render children()}
    </a>
    <!-- eslint-enable svelte/no-navigation-without-resolve -->
{:else}
    <button type="button" class={classes} {...rest as HTMLButtonAttributes}>{@render children()}</button>
{/if}
