<script lang="ts">
    import Tag from "$lib/components/blueprint/Tag.svelte";
    import techStack from "$lib/content/main-page/tech-stack.json";
    import { cn } from "$lib/utils";

    let { class: className }: { class?: string } = $props();

    const groups = [
        { label: "Languages", items: techStack.languages },
        { label: "Technologies", items: techStack.technologies },
    ];
</script>

<div class={cn("flex flex-col", className)}>
    {#each groups as group (group.label)}
        <div>
            <p class="mb-2 font-mono text-[11px] font-medium uppercase leading-[normal] tracking-[.08em] text-subtle">
                {group.label}
            </p>
            <ul class="flex flex-wrap gap-[6px]">
                {#each group.items as item (item)}
                    <li class="flex"><Tag>{item}</Tag></li>
                {/each}
            </ul>
        </div>
    {/each}
</div>
