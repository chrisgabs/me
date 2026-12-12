<script lang="ts">
    import { onMount } from "svelte";
    import SEO from "$lib/components/SEO.svelte";
    import MobileNav from "$lib/components/layout/MobileNav.svelte";
    import Sidebar from "$lib/components/layout/Sidebar.svelte";
    import { ScrollSpy } from "$lib/navigation/scrollSpy.svelte";
    import { SECTIONS } from "$lib/navigation/sections";
    import AboutSection from "$lib/components/sections/AboutSection.svelte";
    import ExperienceSection from "$lib/components/sections/ExperienceSection.svelte";
    import ProjectsSection from "$lib/components/sections/ProjectsSection.svelte";
    import WritingSection from "$lib/components/sections/WritingSection.svelte";

    let { data } = $props();

    const spy = new ScrollSpy(SECTIONS.map((section) => section.id));
    onMount(() => spy.start());
</script>

<SEO
    title="Christian Bayquen"
    description="Welcome to my personal website! Dive into a self-documentation of my career, where I showcase my personal projects, share insights from my professional endeavors, and express my thoughts through articles on various topics. Join me as I navigate through the ever-evolving landscape of technology and innovation."
    keywords="Christian Bayquen, developer, software engineer, portfolio, projects, programming, coding, web development"
    url="https://cbayquen.com"
/>

<!-- 900px and up: centered 1280px container with ink side borders on the grid background.
     Below 900px: full-bleed, sidebar on top, sticky section nav under it. -->
<div class="min-h-screen font-sans leading-[normal] text-ink min-[900px]:px-[clamp(12px,3vw,40px)]">
    <div
        class="mx-auto flex min-h-screen max-w-[1280px] flex-wrap bg-paper min-[900px]:border-x min-[900px]:border-ink"
    >
        <Sidebar {spy} />
        <MobileNav {spy} />

        <!-- Order, headings and numbers come from content/main-page/sections.json. An ink rule
             separates the sections and the last one gets the end-of-page padding, whichever it is.
             Sections sit below the 44px sticky nav when scrolled to on narrow screens. -->
        <main
            class="min-w-0 flex-[999_1_560px] [&>section:last-child]:pb-16 [&>section:not(:last-child)]:border-b [&>section:not(:last-child)]:border-ink max-[899px]:[&>section]:scroll-mt-11"
        >
            {#each SECTIONS as { id, number, heading } (id)}
                {#if id === "about"}
                    <AboutSection {number} {heading} />
                {:else if id === "work"}
                    <ExperienceSection {number} {heading} />
                {:else if id === "projects"}
                    <ProjectsSection {number} {heading} />
                {:else if id === "writing"}
                    <WritingSection {number} {heading} posts={data.posts} />
                {/if}
            {/each}
        </main>
    </div>
</div>
