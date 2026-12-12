<script lang="ts">
    import { resolve } from "$app/paths";
    import { SvelteSet } from "svelte/reactivity";
    import FilterGroup from "$lib/components/archive/FilterGroup.svelte";
    import ProjectRow from "$lib/components/archive/ProjectRow.svelte";
    import LinkButton from "$lib/components/blueprint/LinkButton.svelte";
    import archive from "$lib/content/projects-archive/data.json";
    import { matchesFilters } from "$lib/content/archiveFilter";
    import { visibleItems } from "$lib/content/visibleItems";
    import type { ArchiveProject } from "$lib/types";
    import { cn } from "$lib/utils";

    const projects = visibleItems<ArchiveProject>(archive.data);

    /** Filter options that are on (any match shows a project). */
    const active = new SvelteSet<string>();
    /** Titles of the open rows; rows start open unless expandedByDefault is false. */
    const openRows = new SvelteSet<string>(projects.filter((p) => p.expandedByDefault !== false).map((p) => p.title));
    /** The filter panel below 900px (always shown from 900px up). */
    let filtersOpen = $state(false);

    const shown = $derived(projects.filter((project) => matchesFilters(project, active)));
    const allOpen = $derived(shown.length > 0 && shown.every((project) => openRows.has(project.title)));

    function toggle(set: SvelteSet<string>, value: string) {
        if (set.has(value)) set.delete(value);
        else set.add(value);
    }

    /** Expand or collapse every row (this overrides each row's own state). */
    function setAll(open: boolean) {
        openRows.clear();
        if (open) for (const project of projects) openRows.add(project.title);
    }
</script>

<svelte:head>
    <title>Christian Bayquen - Projects</title>
    <meta name="description" content={archive.intro} />
</svelte:head>

<div class="min-h-screen font-sans leading-[normal] text-ink min-[900px]:px-[clamp(12px,3vw,40px)]">
    <div class="mx-auto min-h-screen max-w-[1280px] bg-paper min-[900px]:border-x min-[900px]:border-ink">
        <header
            class="border-b border-ink px-5 pb-8 pt-7 min-[900px]:px-[clamp(20px,4vw,48px)] min-[900px]:pb-10 min-[900px]:pt-14"
        >
            <LinkButton href={resolve("/")}>← cbayquen.com</LinkButton>
            <p
                aria-hidden="true"
                class="mt-8 flex items-center gap-[14px] font-mono text-[12px] font-medium uppercase leading-[normal] tracking-[.08em]"
            >
                <span class="tracking-normal text-accent">[—]</span>
                <span>Archive</span>
                <span class="h-px flex-1 bg-line"></span>
            </p>
            <h1 class="mt-5 text-[40px] font-bold leading-[1.05] tracking-[-0.03em]">{archive.title}</h1>
            <p class="mt-3 max-w-[560px] text-[16px] leading-[1.65] text-copy">{archive.intro}</p>
        </header>

        <div class="flex flex-col min-[900px]:flex-row">
            <aside
                aria-label="Filters"
                class="border-b border-ink px-5 py-6 min-[900px]:sticky min-[900px]:top-0 min-[900px]:max-h-screen min-[900px]:w-[280px] min-[900px]:flex-none min-[900px]:self-start min-[900px]:overflow-y-auto min-[900px]:border-b-0 min-[900px]:px-7 min-[900px]:py-10"
            >
                <button
                    type="button"
                    aria-expanded={filtersOpen}
                    aria-controls="filter-panel"
                    onclick={() => (filtersOpen = !filtersOpen)}
                    class="mb-4 border border-ink bg-surface px-3 py-2 font-mono text-[12px] font-medium leading-[normal] hover:border-accent hover:text-accent min-[900px]:hidden"
                >
                    Filters ({active.size}) {filtersOpen ? "▴" : "▾"}
                </button>
                <div
                    id="filter-panel"
                    class={cn("mb-6 flex flex-col gap-5 min-[900px]:mb-8", !filtersOpen && "max-[899px]:hidden")}
                >
                    <FilterGroup
                        label="Languages"
                        options={archive.constants.languages}
                        {active}
                        ontoggle={(option) => toggle(active, option)}
                    />
                    <FilterGroup
                        label="Tags"
                        options={archive.constants.tags}
                        {active}
                        ontoggle={(option) => toggle(active, option)}
                    />
                    <div>
                        <LinkButton
                            disabled={active.size === 0}
                            onclick={() => active.clear()}
                            class="disabled:cursor-default disabled:border-line disabled:text-subtle"
                        >
                            Clear filters
                        </LinkButton>
                    </div>
                </div>
                <div class="flex flex-wrap items-center gap-x-4 gap-y-3 min-[900px]:flex-col min-[900px]:items-start">
                    <LinkButton onclick={() => setAll(!allOpen)}>{allOpen ? "Collapse all" : "Expand all"}</LinkButton>
                    <p class="font-mono text-[12px] text-subtle" aria-live="polite">
                        Showing {shown.length} of {projects.length}
                    </p>
                </div>
            </aside>

            <main
                class="min-w-0 flex-1 px-5 pb-16 pt-8 min-[900px]:border-l min-[900px]:border-ink min-[900px]:px-[clamp(20px,4vw,48px)] min-[900px]:pt-10"
            >
                {#if shown.length === 0}
                    <p class="font-mono text-[14px] text-subtle">// no projects match these filters</p>
                {/if}
                <ul class="flex max-w-[760px] flex-col gap-6">
                    {#each shown as project, index (project.title)}
                        <li>
                            <ProjectRow
                                {project}
                                priority={index === 0}
                                open={openRows.has(project.title)}
                                ontoggle={() => toggle(openRows, project.title)}
                            />
                        </li>
                    {/each}
                </ul>
            </main>
        </div>
    </div>
</div>
