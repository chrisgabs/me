<!-- One archive project: title, short description and tags, with a disclosure for the gallery, full
     description and links. The panel's content renders only while open (no hidden galleries loading). -->
<script lang="ts">
    import LinkButton from "$lib/components/blueprint/LinkButton.svelte";
    import Tag from "$lib/components/blueprint/Tag.svelte";
    import Gallery from "$lib/components/utility/gallery.svelte";
    import type { ArchiveProject } from "$lib/types";

    let {
        project,
        open,
        ontoggle,
        priority = false,
    }: {
        project: ArchiveProject;
        open: boolean;
        ontoggle: () => void;
        /** The first row: its first screenshot is the page's largest image, so load it right away. */
        priority?: boolean;
    } = $props();

    const id = $props.id();
</script>

<article class="border border-ink bg-surface hover:border-accent">
    <h2>
        <button
            type="button"
            aria-expanded={open}
            aria-controls="{id}-panel"
            onclick={ontoggle}
            class="group flex w-full items-start justify-between gap-4 px-4 pt-4 text-left text-[20px] font-semibold leading-[1.3]"
        >
            <span class="group-hover:text-accent">{project.title}</span>
            <span
                aria-hidden="true"
                class="mt-[2px] flex h-6 w-6 flex-none items-center justify-center border border-ink font-mono text-[14px] font-medium leading-none group-hover:border-accent group-hover:text-accent"
            >
                {open ? "−" : "+"}
            </span>
        </button>
    </h2>
    <div class="flex flex-col gap-[10px] px-4 pb-4 pt-2">
        {#if project.shortDescription}
            <p class="text-[14px] leading-[1.6] text-copy">{project.shortDescription}</p>
        {/if}
        <ul class="flex flex-wrap gap-[6px]" aria-label="Technologies">
            {#each project.tags as tag (tag)}
                <li class="flex"><Tag>{tag}</Tag></li>
            {/each}
        </ul>
    </div>
    <div id="{id}-panel">
        {#if open}
            <div class="border-t border-ink">
                {#if project.images.length > 0}
                    <div class="box-content aspect-[16/10] w-full overflow-hidden border-b border-ink bg-tint">
                        <Gallery
                            images={project.images}
                            title={project.title}
                            galleryIsExpandable={project.galleryExpandable}
                            {priority}
                        />
                    </div>
                {/if}
                <div class="flex flex-col gap-[14px] p-4">
                    {#if project.longDescription}
                        <p class="max-w-[680px] text-[15px] leading-[1.6] text-copy">{project.longDescription}</p>
                    {/if}
                    {#if project.githubLink || project.liveLink}
                        <div class="flex gap-2">
                            {#if project.githubLink}
                                <LinkButton href={project.githubLink} aria-label="{project.title} on GitHub">
                                    GitHub
                                </LinkButton>
                            {/if}
                            {#if project.liveLink}
                                <LinkButton href={project.liveLink} aria-label="{project.title} live demo">
                                    Live demo
                                </LinkButton>
                            {/if}
                        </div>
                    {/if}
                </div>
            </div>
        {/if}
    </div>
</article>
