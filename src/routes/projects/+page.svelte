<!-- Projects archive (REDESIGN_PLAN 2.2; docs/design/archive(-mobile).dc.html). Filter and open state
     live here, never in the JSON; hidden items are left out through visibleItems. -->
<script lang="ts">
    import { resolve } from "$app/paths";
    import { SvelteSet } from "svelte/reactivity";
    import ArchiveCard from "$lib/components/archive/ArchiveCard.svelte";
    import ArchiveToolbar from "$lib/components/archive/ArchiveToolbar.svelte";
    import FilterRail from "$lib/components/archive/FilterRail.svelte";
    import type { FilterGroup } from "$lib/components/archive/filters";
    import LinkButton from "$lib/components/blueprint/LinkButton.svelte";
    import archive from "$lib/content/projects-archive/data.json";
    import { matchesFilters } from "$lib/content/archiveFilter";
    import { visibleItems } from "$lib/content/visibleItems";
    import type { ArchiveProject } from "$lib/types";

    const projects = visibleItems<ArchiveProject>(archive.data);
    const groups: FilterGroup[] = [
        { label: "Languages", options: archive.constants.languages },
        { label: "Tags", options: archive.constants.tags },
    ];

    /** Filter options that are on (any match shows a project). */
    const active = new SvelteSet<string>();
    /**
     * Titles of the open cards. On the first view every card is open when the archive JSON sets
     * expandAllByDefault; otherwise only the projects marked expandedByDefault are.
     */
    const openCards = new SvelteSet<string>(
        projects.filter((p) => archive.expandAllByDefault || p.expandedByDefault === true).map((p) => p.title),
    );

    const shown = $derived(projects.filter((project) => matchesFilters(project, active)));
    const allOpen = $derived(shown.length > 0 && shown.every((project) => openCards.has(project.title)));

    function toggle(set: SvelteSet<string>, value: string) {
        if (set.has(value)) set.delete(value);
        else set.add(value);
    }

    /** "Expand all" opens exactly the cards shown; "Collapse all" closes every card. */
    function toggleAll() {
        const open = !allOpen;
        openCards.clear();
        if (open) for (const project of shown) openCards.add(project.title);
    }

    const filterProps = $derived({
        groups,
        active,
        ontoggle: (option: string) => toggle(active, option),
        onclear: () => active.clear(),
        shown: shown.length,
        total: projects.length,
        allOpen,
        ontoggleall: toggleAll,
    });
</script>

<svelte:head>
    <title>Christian Bayquen - Projects</title>
    <meta name="description" content={archive.intro} />
</svelte:head>

<div class="min-h-screen font-sans leading-[normal] text-ink min-[900px]:px-[clamp(12px,3vw,40px)]">
    <div class="mx-auto min-h-screen max-w-[1280px] bg-paper min-[900px]:border-x min-[900px]:border-ink">
        <header
            class="border-b border-ink p-5 py-6 min-[900px]:px-[clamp(20px,4vw,48px)] min-[900px]:pb-8 min-[900px]:pt-10"
        >
            <LinkButton href={resolve("/")} class="inline-flex items-center gap-2">← Home</LinkButton>
            <div class="mt-[22px] flex flex-wrap items-baseline gap-3 min-[900px]:mt-7 min-[900px]:gap-[14px]">
                <h1 class="text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] min-[900px]:text-[40px]">
                    {archive.title}
                </h1>
                <span class="font-mono text-[12px] font-medium text-accent">
                    [{projects.length}] <span class="sr-only">projects</span>
                </span>
            </div>
            <p
                class="mt-3 text-[15px] leading-[1.6] text-copy min-[900px]:mt-[14px] min-[900px]:max-w-[560px] min-[900px]:text-[16px] min-[900px]:leading-[1.65]"
            >
                {archive.intro}
            </p>
        </header>

        <ArchiveToolbar {...filterProps} />

        <div class="flex flex-wrap">
            <FilterRail {...filterProps} />

            <main
                class="flex min-w-0 flex-[999_1_560px] flex-col gap-3 px-5 pb-12 pt-5 min-[900px]:gap-4 min-[900px]:px-[clamp(20px,4vw,48px)] min-[900px]:pb-16 min-[900px]:pt-7"
            >
                {#if shown.length === 0}
                    <p class="font-mono text-[14px] text-subtle">// no projects match these filters</p>
                {/if}
                {#each shown as project, index (project.title)}
                    <ArchiveCard
                        {project}
                        number={index + 1}
                        open={openCards.has(project.title)}
                        ontoggle={() => toggle(openCards, project.title)}
                    />
                {/each}
            </main>
        </div>
    </div>
</div>
