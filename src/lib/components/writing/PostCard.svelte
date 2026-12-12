<!-- One post as a card (REDESIGN_PLAN 2.4; the Writing section of blueprint.dc.html and the list in
     writing-index.dc.html): date, title, description and tags, read time. The whole card is the link.
     The row wraps on narrow cards, as in the design: date, then the text, then the read time. -->
<script lang="ts">
    import { resolve } from "$app/paths";
    import Tag from "$lib/components/blueprint/Tag.svelte";
    import type { PostSummary } from "$lib/writing/types";
    import { cn } from "$lib/utils";

    type Props = {
        post: PostSummary;
        /** "home": accent date, 280px text column. "index": muted date, 300px text column. */
        variant?: "home" | "index";
    };

    let { post, variant = "home" }: Props = $props();
</script>

<a
    href={resolve("/writing/[slug]", { slug: post.slug })}
    class="group relative flex flex-wrap items-start gap-x-7 gap-y-2 border border-ink bg-surface p-[18px] transition-[border-color] duration-150 hover:border-accent"
>
    <time
        datetime={post.date}
        class={cn(
            "flex-[0_0_96px] pt-1 font-mono text-[12px] font-medium",
            variant === "home" ? "text-accent" : "text-subtle",
        )}
    >
        {post.date}
    </time>
    <span class={cn("flex min-w-0 flex-col gap-2", variant === "home" ? "flex-[1_1_280px]" : "flex-[1_1_300px]")}>
        <h3 class="text-[20px] font-semibold leading-[1.3] transition-colors duration-150 group-hover:text-accent">
            {post.title}
        </h3>
        <span class="text-[14px] leading-[1.6] text-copy">{post.description}</span>
        {#if post.tags.length > 0}
            <span class="flex flex-wrap gap-[6px]">
                {#each post.tags as tag (tag)}
                    <Tag>{tag}</Tag>
                {/each}
            </span>
        {/if}
    </span>
    <span class="whitespace-nowrap pt-1 font-mono text-[12px] text-subtle">
        {post.readingMinutes} min read <span aria-hidden="true">→</span>
    </span>
</a>
