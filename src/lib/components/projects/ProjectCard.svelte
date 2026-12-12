<script lang="ts">
    import CornerMarks from "$lib/components/blueprint/CornerMarks.svelte";
    import LinkButton from "$lib/components/blueprint/LinkButton.svelte";
    import Tag from "$lib/components/blueprint/Tag.svelte";
    import Gallery from "$lib/components/utility/gallery.svelte";
    import type { FeaturedProject } from "$lib/types";

    let { project, number }: { project: FeaturedProject; number: number } = $props();

    const id = $derived(`project-${number}`);
</script>

<article aria-labelledby={id} class="relative flex h-full flex-col border border-ink bg-surface hover:border-accent">
    <CornerMarks />
    <div
        class="flex justify-between border-b border-ink px-3 py-2 font-mono text-[11px] font-medium uppercase leading-[normal] tracking-[.06em]"
    >
        <span>Project {String(number).padStart(2, "0")}</span>
        {#if project.liveLink}
            <span class="text-accent">Live</span>
        {:else}
            <span class="text-subtle">Source</span>
        {/if}
    </div>
    <!-- box-content: as in the design, the 1px border sits below the 16:10 area. -->
    <div class="box-content aspect-[16/10] w-full overflow-hidden border-b border-ink bg-tint">
        <Gallery
            images={project.images}
            title={project.title}
            galleryIsExpandable={project.galleryExpandable ?? true}
        />
    </div>
    <div class="flex flex-1 flex-col gap-[10px] p-4">
        <h3 {id} class="text-[21px] font-semibold leading-[1.2]">{project.title}</h3>
        <p class="text-[14px] font-normal leading-[1.6] text-copy">{project.description}</p>
        <ul class="flex flex-wrap gap-[6px]" aria-label="Technologies">
            {#each project.tags as tag (tag)}
                <li class="flex"><Tag>{tag}</Tag></li>
            {/each}
        </ul>
        <div class="mt-auto flex gap-2 pt-[6px]">
            <LinkButton href={project.githubLink} surface={false} aria-label="{project.title} on GitHub">
                GitHub
            </LinkButton>
            {#if project.liveLink}
                <LinkButton href={project.liveLink} surface={false} aria-label="{project.title} live demo">
                    Live demo
                </LinkButton>
            {/if}
        </div>
    </div>
</article>
