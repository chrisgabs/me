<!-- A post's header (post.dc.html): date and read time, title, the description as a standfirst, tags. -->
<script lang="ts">
    import Tag from "$lib/components/blueprint/Tag.svelte";
    import type { PostSummary } from "$lib/writing/types";

    let { post }: { post: PostSummary } = $props();
</script>

<header class="border-b border-ink px-5 py-6 min-[900px]:px-[clamp(20px,4vw,48px)] min-[900px]:py-10">
    <p class="mb-[18px] flex flex-wrap gap-x-4 gap-y-[6px] font-mono text-[12px] font-medium text-accent">
        <time datetime={post.date}>{post.date}</time>
        <span class="text-subtle">{post.readingMinutes} min read</span>
    </p>
    <h1 class="max-w-[880px] text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] min-[900px]:text-[40px]">
        {post.title}
    </h1>
    <p class="mt-4 max-w-[680px] text-[16px] leading-[1.6] text-copy min-[900px]:text-[18px]">
        {post.description}
    </p>
    {#if post.tags.length > 0}
        <ul class="mt-5 flex flex-wrap gap-[6px]" aria-label="Tags">
            {#each post.tags as tag (tag)}
                <li class="flex"><Tag>{tag}</Tag></li>
            {/each}
        </ul>
    {/if}
</header>
