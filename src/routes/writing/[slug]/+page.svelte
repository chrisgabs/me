<!-- A post (REDESIGN_PLAN 2.6; docs/design/post.dc.html and post-mobile.dc.html). The body is HTML built
     from the Markdown at prerender time, styled by prose.css. -->
<script lang="ts">
    import { onMount } from "svelte";
    import { resolve } from "$app/paths";
    import { copyCode } from "$lib/actions/copyCode";
    import LinkButton from "$lib/components/blueprint/LinkButton.svelte";
    import PostHeader from "$lib/components/writing/PostHeader.svelte";
    import PostNav from "$lib/components/writing/PostNav.svelte";
    import PostToc from "$lib/components/writing/PostToc.svelte";
    import ReadingProgress from "$lib/components/writing/ReadingProgress.svelte";
    import "$lib/components/writing/prose.css";
    import { ScrollSpy } from "$lib/navigation/scrollSpy.svelte";

    let { data } = $props();

    const SITE = "Christian Bayquen";

    // A post page is built per slug, so its headings do not change while it is open.
    // svelte-ignore state_referenced_locally
    const spy = new ScrollSpy(data.post.toc.map((item) => item.id));
    onMount(() => spy.start());
</script>

<svelte:head>
    <title>{data.post.title} - {SITE}</title>
    <meta name="description" content={data.post.description} />
    <meta property="og:type" content="article" />
    <meta property="og:title" content={data.post.title} />
    <meta property="og:description" content={data.post.description} />
    <meta property="og:site_name" content={SITE} />
    <meta property="article:published_time" content={data.post.date} />
</svelte:head>

<div class="min-h-screen font-sans leading-[normal] text-ink min-[900px]:px-[clamp(12px,3vw,40px)]">
    <ReadingProgress />
    <div class="mx-auto min-h-screen max-w-[1280px] bg-paper min-[900px]:border-x min-[900px]:border-ink">
        <nav
            id="top"
            aria-label="Site"
            class="flex items-center justify-between gap-3 border-b border-ink px-5 py-3 min-[900px]:px-[clamp(20px,4vw,48px)] min-[900px]:py-4"
        >
            <LinkButton href={resolve("/writing")} class="inline-flex items-center gap-2">← All writing</LinkButton>
            <a
                href={resolve("/")}
                class="font-mono text-[12px] font-medium uppercase tracking-[.06em] hover:text-accent"
            >
                {SITE}
            </a>
        </nav>

        <main>
            <PostHeader post={data.post} />

            <div
                class="flex flex-wrap px-5 pb-12 pt-7 min-[900px]:flex-nowrap min-[900px]:gap-8 min-[900px]:px-[clamp(20px,4vw,48px)] min-[900px]:pb-16 min-[900px]:pt-12"
            >
                {#if data.post.toc.length > 0}
                    <PostToc toc={data.post.toc} {spy} variant="rail" />
                {/if}
                <article class="min-w-0 flex-[1_1_100%] min-[900px]:flex-[1_1_520px]">
                    {#if data.post.toc.length > 0}
                        <PostToc toc={data.post.toc} {spy} variant="box" />
                    {/if}
                    <!-- Trusted HTML: built at prerender time from the site's own Markdown files. -->
                    <!-- eslint-disable-next-line svelte/no-at-html-tags -->
                    <div class="prose max-w-[720px]" use:copyCode>{@html data.post.html}</div>
                    <PostNav adjacent={data.adjacent} />
                </article>
            </div>
        </main>
    </div>
</div>
