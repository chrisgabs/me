<!-- The archive's sticky toolbar below 900px (archive-mobile.dc.html): "Filters +/−" opens the filter
     panel (two columns of checkboxes and "Clear filters"), then expand/collapse all and the count. -->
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

    let open = $state(false);
    const id = $props.id();

    const button =
        "border border-ink bg-surface px-3 py-2 font-mono text-[12px] font-medium text-ink transition-[color,border-color] duration-150 hover:border-accent hover:text-accent";
</script>

<section aria-label="Filters" class="sticky top-0 z-[5] border-b border-ink bg-paper min-[900px]:hidden">
    <div class="flex items-center gap-2 px-5 py-3">
        <button
            type="button"
            aria-expanded={open}
            aria-controls="{id}-filters"
            onclick={() => (open = !open)}
            class={button}
        >
            Filters {open ? "−" : "+"}{active.size > 0 ? ` (${active.size})` : ""}
        </button>
        <button type="button" onclick={ontoggleall} class={button}>{allOpen ? "Collapse all" : "Expand all"}</button>
        <p aria-live="polite" class="ml-auto font-mono text-[11px] text-subtle">
            {shown} / {total} <span class="sr-only">projects shown</span>
        </p>
    </div>
    <div
        id="{id}-filters"
        hidden={!open}
        class="flex flex-col gap-5 border-t border-line bg-surface px-5 pb-5 pt-4 [&[hidden]]:hidden"
    >
        {#each groups as group (group.label)}
            <fieldset>
                <legend
                    class="mb-2 w-full p-0 font-mono text-[11px] font-medium uppercase tracking-[.08em] text-subtle"
                >
                    {group.label}
                </legend>
                <div class="grid grid-cols-2 gap-x-4 gap-y-[2px]">
                    {#each group.options as option (option)}
                        <FilterOption
                            label={option}
                            size="lg"
                            checked={active.has(option)}
                            onchange={() => ontoggle(option)}
                            class="py-1"
                        />
                    {/each}
                </div>
            </fieldset>
        {/each}
        <button
            type="button"
            onclick={onclear}
            class="self-start border border-line bg-surface px-[10px] py-[6px] font-mono text-[11px] font-medium text-subtle transition-[color,border-color] duration-150 hover:border-accent hover:text-accent"
        >
            Clear filters
        </button>
    </div>
</section>
