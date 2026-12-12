<!-- Sticky horizontal section nav below 900px. -->
<script lang="ts">
    import { SECTIONS, type SectionId } from "$lib/navigation/sections";
    import type { ScrollSpy } from "$lib/navigation/scrollSpy.svelte";
    import { cn } from "$lib/utils";

    let { spy }: { spy: ScrollSpy<SectionId> } = $props();
</script>

<nav
    aria-label="Sections"
    class="sticky top-0 z-[5] flex basis-full border-b border-ink bg-paper font-mono text-[11px] font-medium uppercase leading-[normal] tracking-[.06em] min-[900px]:hidden"
>
    {#each SECTIONS as section (section.id)}
        {@const active = spy.active === section.id}
        <a
            href="#{section.id}"
            aria-current={active ? "true" : undefined}
            onclick={() => spy.select(section.id)}
            class={cn(
                "flex-1 py-[14px] text-center transition-colors duration-150 ease-[ease] hover:text-accent",
                active ? "-mb-px border-b-2 border-accent text-accent" : "text-subtle",
            )}
        >
            {section.navLabel}
        </a>
    {/each}
</nav>
