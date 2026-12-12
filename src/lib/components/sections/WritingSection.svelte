<!-- [04] Writing (REDESIGN_PLAN 2.4): the latest posts as cards and a link to /writing; the
     coming-soon line while there are no visible posts. -->
<script lang="ts">
    import { resolve } from "$app/paths";
    import LinkButton from "$lib/components/blueprint/LinkButton.svelte";
    import SectionHeader from "$lib/components/blueprint/SectionHeader.svelte";
    import PostCard from "$lib/components/writing/PostCard.svelte";
    import type { PostSummary } from "$lib/writing/types";

    /** How many posts the home page shows. */
    const LATEST = 3;

    let { number, heading, posts }: { number: string; heading: string; posts: PostSummary[] } = $props();

    const latest = $derived(posts.slice(0, LATEST));
</script>

<section id="writing" class="px-5 py-12 min-[900px]:px-[clamp(20px,4vw,48px)]">
    <SectionHeader {number} label={heading} class="mb-6" />
    {#if latest.length === 0}
        <p class="font-mono text-[14px] font-normal leading-[normal] text-subtle">
            // coming soon: my two cents on all things
        </p>
    {:else}
        <div class="flex flex-col gap-3">
            {#each latest as post (post.slug)}
                <PostCard {post} />
            {/each}
        </div>
        {#if latest.length < LATEST}
            <p class="mt-[14px] font-mono text-[13px] leading-[normal] text-subtle">// more posts on the way</p>
        {/if}
        <LinkButton href={resolve("/writing")} size="lg" class="mt-6">View all writing →</LinkButton>
    {/if}
</section>
