<!-- The archive's filter rail from 900px (archive.dc.html): filter groups, the count and expand/collapse
     all. Sticky, scrolling inside itself when taller than the viewport. -->
<script lang="ts">
    import FilterOption from "./FilterOption.svelte";
    import type { FilterGroup } from "./filters";

    type Props = {
        groups: FilterGroup[];
        active: ReadonlySet<string>;
        ontoggle: (option: string) => void;
        onclear: () => void;
        shown: number;
        total: number;
        allOpen: boolean;
        ontoggleall: () => void;
    };

    let { groups, active, ontoggle, onclear, shown, total, allOpen, ontoggleall }: Props = $props();

    const smallCaps = "font-mono text-[11px] font-medium uppercase tracking-[.08em]";
</script>

<aside
    aria-label="Filters"
    class="sticky top-0 flex max-h-screen max-w-[300px] flex-[1_1_260px] flex-col gap-7 self-start overflow-y-auto border-r border-ink px-6 pb-8 pt-7 max-[899px]:hidden"
>
    <div class="flex items-center justify-between gap-3">
        <h2 class="font-mono text-[12px] font-medium uppercase tracking-[.08em]">Filters</h2>
        <button
            type="button"
            onclick={onclear}
            class="border border-line bg-surface px-2 py-1 font-mono text-[11px] font-medium text-subtle transition-[color,border-color] duration-150 hover:border-accent hover:text-accent"
        >
            Clear
        </button>
    </div>
    {#each groups as group (group.label)}
        <fieldset>
            <legend class="mb-3 w-full p-0 text-subtle {smallCaps}">{group.label}</legend>
            <div class="flex flex-col gap-[10px]">
                {#each group.options as option (option)}
                    <FilterOption label={option} checked={active.has(option)} onchange={() => ontoggle(option)} />
                {/each}
            </div>
        </fieldset>
    {/each}
    <div class="flex flex-col gap-3 border-t border-line pt-5">
        <p aria-live="polite" class="font-mono text-[12px] text-subtle">Showing {shown} of {total}</p>
        <button
            type="button"
            onclick={ontoggleall}
            class="self-start border border-ink bg-surface px-[10px] py-[6px] font-mono text-[12px] font-medium text-ink transition-[color,border-color] duration-150 hover:border-accent hover:text-accent"
        >
            {allOpen ? "Collapse all" : "Expand all"}
        </button>
    </div>
</aside>
