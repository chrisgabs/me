<!-- "← Previous" (older) and "Next →" (newer) post cards under a post (post.dc.html); a card is left out
     when there is no such post. -->
<script lang="ts">
    import { resolve } from "$app/paths";
    import type { AdjacentPosts, PostSummary } from "$lib/writing/types";

    let { adjacent }: { adjacent: AdjacentPosts } = $props();
</script>

{#snippet card(post: PostSummary, label: string, end: boolean)}
    <a
        href={resolve("/writing/[slug]", { slug: post.slug })}
        rel={end ? "next" : "prev"}
        class="group flex-[1_1_220px] border border-ink bg-surface px-4 py-[14px] transition-[color,border-color] duration-150 hover:border-accent {end
            ? 'text-right'
            : ''}"
    >
        <span class="mb-[6px] block font-mono text-[11px] font-medium uppercase tracking-[.06em] text-subtle">
            {label}
        </span>
        <span class="text-[15px] font-semibold leading-[1.3] transition-colors duration-150 group-hover:text-accent">
            {post.title}
        </span>
    </a>
{/snippet}

{#if adjacent.previous || adjacent.next}
    <nav
        aria-label="More posts"
        class="mt-16 flex max-w-[720px] flex-wrap justify-between gap-3 border-t border-ink pt-6"
    >
        {#if adjacent.previous}{@render card(adjacent.previous, "← Previous", false)}{/if}
        {#if adjacent.next}{@render card(adjacent.next, "Next →", true)}{/if}
    </nav>
{/if}
