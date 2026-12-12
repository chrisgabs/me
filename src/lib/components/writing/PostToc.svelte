<!-- "On this page" (post.dc.html and post-mobile.dc.html). From 900px a sticky rail beside the article
     (1px rule, the current section in accent with a 2px bar, "↑ Back to top"); below 900px a bordered
     box above the article with [01] numbers. Both follow the same scroll-spy. -->
<script lang="ts">
    import type { ScrollSpy } from "$lib/navigation/scrollSpy.svelte";
    import type { TocItem } from "$lib/writing/types";
    import { cn } from "$lib/utils";

    type Props = {
        toc: TocItem[];
        spy: ScrollSpy<string>;
        variant: "rail" | "box";
    };

    let { toc, spy, variant }: Props = $props();

    const number = (index: number) => `[${String(index + 1).padStart(2, "0")}]`;
</script>

{#snippet link(item: TocItem, index: number, className: string, nested = false)}
    {@const active = spy.active === item.id}
    <a
        href="#{item.id}"
        aria-current={active ? "location" : undefined}
        onclick={() => spy.select(item.id)}
        class={cn(
            "transition-colors duration-150 hover:text-accent",
            active ? "text-accent" : "text-subtle",
            className,
            nested && "pl-7 text-[13px]",
        )}
    >
        {variant === "box" && !nested ? `${number(index)} ${item.label}` : item.label}
    </a>
{/snippet}

{#if variant === "rail"}
    <aside class="flex-[0_0_240px] pr-6 max-[899px]:hidden">
        <div class="sticky top-8">
            <h2
                id="toc-rail-label"
                class="mb-[14px] font-mono text-[11px] font-medium uppercase tracking-[.08em] text-subtle"
            >
                On this page
            </h2>
            <nav aria-labelledby="toc-rail-label" class="flex flex-col border-l border-line">
                {#each toc as item, index (item.id)}
                    {@render link(
                        item,
                        index,
                        cn(
                            "-ml-px border-l-2 py-[7px] pl-[14px] text-[14px] leading-[1.4]",
                            spy.active === item.id ? "border-accent" : "border-transparent",
                        ),
                    )}
                    {#each item.children as child (child.id)}
                        {@render link(
                            child,
                            index,
                            "-ml-px border-l-2 border-transparent py-1 pl-[14px] leading-[1.4]",
                            true,
                        )}
                    {/each}
                {/each}
            </nav>
            <a
                href="#top"
                class="mt-7 inline-block border border-line bg-surface px-[10px] py-[6px] font-mono text-[11px] font-medium text-subtle transition-[color,border-color] duration-150 hover:border-accent hover:text-accent"
            >
                ↑ Back to top
            </a>
        </div>
    </aside>
{:else}
    <nav aria-labelledby="toc-box-label" class="mb-7 border border-ink bg-surface min-[900px]:hidden">
        <h2
            id="toc-box-label"
            class="border-b border-ink px-3 py-2 font-mono text-[11px] font-medium uppercase tracking-[.06em]"
        >
            On this page
        </h2>
        <div class="flex flex-col py-[6px]">
            {#each toc as item, index (item.id)}
                {@render link(item, index, "px-3 py-[7px] text-[14px]")}
                {#each item.children as child (child.id)}
                    {@render link(child, index, "px-3 py-1", true)}
                {/each}
            {/each}
        </div>
    </nav>
{/if}
