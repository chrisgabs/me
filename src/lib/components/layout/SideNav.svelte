<!-- Vertical section nav in the sidebar (900px and up). -->
<script lang="ts">
    import { SECTIONS, type SectionId } from "$lib/navigation/sections";
    import type { ScrollSpy } from "$lib/navigation/scrollSpy.svelte";
    import { cn } from "$lib/utils";

    let { spy, class: className }: { spy: ScrollSpy<SectionId>; class?: string } = $props();
</script>

<nav
    aria-label="Sections"
    class={cn(
        "flex-col border-t border-line font-mono text-[12px] font-medium uppercase leading-[normal] tracking-[.06em]",
        className,
    )}
>
    {#each SECTIONS as section (section.id)}
        {@const active = spy.active === section.id}
        <a
            href="#{section.id}"
            aria-current={active ? "true" : undefined}
            onclick={() => spy.select(section.id)}
            class={cn(
                "flex justify-between border-b border-line py-[11px] transition-colors duration-150 ease-[ease] hover:text-accent",
                active ? "text-accent" : "text-subtle",
            )}
        >
            <span>{section.navLabel}</span>
            <span>{section.number}{active ? " ■" : ""}</span>
        </a>
    {/each}
</nav>
