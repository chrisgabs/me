<!-- Square bullets: filled for top-level items, outlined for nested ones. -->
<script lang="ts">
    import type { Bullet } from "$lib/types";

    let { items }: { items: (Bullet | string)[] } = $props();

    const bullets = $derived(items.map((item) => (typeof item === "string" ? { text: item } : item)));
</script>

<ul class="bullets mb-[14px] mt-[10px] flex max-w-[680px] flex-col gap-2">
    {#each bullets as bullet, i (i)}
        <li>
            {bullet.text}
            {#if bullet.children?.length}
                <ul class="mt-2 flex flex-col gap-[6px]">
                    {#each bullet.children as child, j (j)}
                        <li class="nested">{child}</li>
                    {/each}
                </ul>
            {/if}
        </li>
    {/each}
</ul>

<style>
    li {
        position: relative;
        padding-left: 18px;
        font-size: 15px;
        font-weight: 400;
        line-height: 1.55;
        color: rgb(var(--bp-copy));
    }

    li::before {
        content: "";
        position: absolute;
        left: 0;
        top: 8px;
        width: 6px;
        height: 6px;
        background: rgb(var(--bp-ink));
    }

    li.nested::before {
        background: rgb(var(--bp-paper));
        border: 1px solid rgb(var(--bp-ink));
    }
</style>
