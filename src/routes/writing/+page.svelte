<!-- Writing index (REDESIGN_PLAN 2.5; docs/design/writing-index.dc.html): header, a one-tag filter and the
     posts grouped by year. The filter is page state; hidden posts never reach this page. -->
<script lang="ts">
    import { resolve } from "$app/paths";
    import LinkButton from "$lib/components/blueprint/LinkButton.svelte";
    import PostCard from "$lib/components/writing/PostCard.svelte";
    import { postTags } from "$lib/writing/tags";
    import { cn } from "$lib/utils";

    let { data } = $props();

    const ALL = "All";
    const INTRO = "Notes on the systems I build: what worked, what did not, and what I would do differently.";

    let active = $state(ALL);

    const chips = $derived([ALL, ...postTags(data.posts)]);
    const shown = $derived(active === ALL ? data.posts : data.posts.filter((post) => post.tags.includes(active)));
    /** Newest year first; posts keep their newest-first order inside each year. */
    const years = $derived.by(() => {
        const groups: { year: string; posts: typeof shown }[] = [];
        for (const post of shown) {
            const year = post.date.slice(0, 4);
            const group = groups.find((candidate) => candidate.year === year);
            if (group) group.posts.push(post);
            else groups.push({ year, posts: [post] });
        }
        return groups;
    });
</script>

<svelte:head>
    <title>Christian Bayquen - Writing</title>
    <meta name="description" content={INTRO} />
</svelte:head>

<div class="min-h-screen font-sans leading-[normal] text-ink min-[900px]:px-[clamp(12px,3vw,40px)]">
    <div class="mx-auto min-h-screen max-w-[1280px] bg-paper min-[900px]:border-x min-[900px]:border-ink">
        <header
            class="border-b border-ink px-5 py-6 min-[900px]:px-[clamp(20px,4vw,48px)] min-[900px]:pb-8 min-[900px]:pt-10"
        >
            <LinkButton href={resolve("/")} class="inline-flex items-center gap-2">← Home</LinkButton>
            <div class="mt-[22px] flex flex-wrap items-baseline gap-3 min-[900px]:mt-7 min-[900px]:gap-[14px]">
                <h1 class="text-[32px] font-semibold leading-[1.1] tracking-[-0.02em] min-[900px]:text-[40px]">
                    Writing
                </h1>
                <span class="font-mono text-[12px] font-medium text-accent">
                    [{data.posts.length}] <span class="sr-only">posts</span>
                </span>
            </div>
            <p
                class="mt-3 text-[15px] leading-[1.6] text-copy min-[900px]:mt-[14px] min-[900px]:max-w-[560px] min-[900px]:text-[16px] min-[900px]:leading-[1.65]"
            >
                {INTRO}
            </p>
        </header>

        <main>
            {#if data.posts.length > 0}
                <div
                    role="group"
                    aria-label="Filter posts by tag"
                    class="flex flex-wrap items-center gap-2 border-b border-line px-5 py-5 min-[900px]:px-[clamp(20px,4vw,48px)]"
                >
                    <span
                        aria-hidden="true"
                        class="mr-2 font-mono text-[11px] font-medium uppercase tracking-[.08em] text-subtle"
                    >
                        Filter
                    </span>
                    {#each chips as chip (chip)}
                        {@const on = chip === active}
                        <button
                            type="button"
                            aria-pressed={on}
                            onclick={() => (active = chip)}
                            class={cn(
                                "border px-[10px] py-[5px] font-mono text-[12px] font-medium transition-colors duration-150",
                                on
                                    ? "border-accent bg-accent text-surface"
                                    : "border-line bg-surface text-ink hover:border-accent hover:text-accent",
                            )}
                        >
                            {chip}
                        </button>
                    {/each}
                    <p aria-live="polite" class="ml-auto font-mono text-[12px] text-subtle">
                        {shown.length} / {data.posts.length} <span class="sr-only">posts shown</span>
                    </p>
                </div>
            {/if}

            <div
                class="box-content flex max-w-[980px] flex-col gap-8 px-5 pb-12 pt-5 min-[900px]:px-[clamp(20px,4vw,48px)] min-[900px]:pb-16 min-[900px]:pt-8"
            >
                {#if data.posts.length === 0}
                    <p class="font-mono text-[14px] text-subtle">// coming soon: my two cents on all things</p>
                {:else if shown.length === 0}
                    <p class="font-mono text-[14px] text-subtle">// no posts with this tag yet</p>
                {/if}
                {#each years as group (group.year)}
                    <section aria-labelledby="year-{group.year}">
                        <div class="mb-4 flex items-center gap-[14px]">
                            <h2 id="year-{group.year}" class="font-mono text-[12px] font-medium text-accent">
                                {group.year}
                            </h2>
                            <span aria-hidden="true" class="h-px flex-1 bg-line"></span>
                        </div>
                        <div class="flex flex-col gap-3">
                            {#each group.posts as post (post.slug)}
                                <PostCard {post} variant="index" />
                            {/each}
                        </div>
                    </section>
                {/each}
            </div>
        </main>
    </div>
</div>
