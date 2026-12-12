<script lang="ts">
    import FilterToggle from "./FilterToggle.svelte";

    let {
        label,
        options,
        active,
        ontoggle,
    }: { label: string; options: string[]; active: ReadonlySet<string>; ontoggle: (option: string) => void } = $props();

    const id = $props.id();
</script>

<div role="group" aria-labelledby="{id}-label">
    <p
        id="{id}-label"
        class="mb-2 font-mono text-[11px] font-medium uppercase leading-[normal] tracking-[.08em] text-subtle"
    >
        {label}
    </p>
    <ul class="flex flex-wrap gap-[6px]">
        {#each options as option (option)}
            <li class="flex">
                <FilterToggle label={option} pressed={active.has(option)} onclick={() => ontoggle(option)} />
            </li>
        {/each}
    </ul>
</div>
