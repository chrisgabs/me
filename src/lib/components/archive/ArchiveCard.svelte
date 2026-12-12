<!-- One archive project (archive.dc.html): the whole header row toggles it; open, it shows the
     description, up to four thumbnails that open the lightbox, and the GitHub and Live site or Paper
     links. -->
<script lang="ts">
    import LinkButton from "$lib/components/blueprint/LinkButton.svelte";
    import { lightbox } from "$lib/components/lightbox/lightbox.svelte";
    import { isImage } from "$lib/media";
    import type { ArchiveProject } from "$lib/types";

    type Props = {
        project: ArchiveProject;
        /** 1-based position in the filtered list. */
        number: number;
        open: boolean;
        ontoggle: () => void;
    };

    let { project, number, open, ontoggle }: Props = $props();

    const id = $props.id();
    const description = $derived(project.longDescription || project.shortDescription);
    const thumbnails = $derived(project.images.slice(0, 4));
    /** Research items link to their paper. */
    const liveLabel = $derived(project.filterTags.includes("Research") ? "Paper" : "Live site");
</script>

<article
    class="relative border border-ink bg-surface transition-[border-color] duration-150 min-[900px]:hover:border-accent"
>
    <h2>
        <button
            type="button"
            aria-expanded={open}
            aria-controls="{id}-panel"
            onclick={ontoggle}
            class="flex w-full items-start gap-3 p-[14px] text-left min-[900px]:gap-4 min-[900px]:px-[18px] min-[900px]:py-4"
        >
            <span class="pt-[3px] font-mono text-[12px] font-medium text-accent min-[900px]:pt-1">
                {String(number).padStart(2, "0")}
            </span>
            <span class="flex min-w-0 flex-1 flex-col gap-[10px]">
                <span
                    class="text-[17px] font-semibold leading-[1.3] [overflow-wrap:anywhere] min-[900px]:text-[20px] min-[900px]:leading-[1.25] min-[900px]:[overflow-wrap:normal]"
                >
                    {project.title}
                </span>
                <span class="flex flex-wrap gap-[6px] text-[12px] font-normal">
                    {#each project.tags as tag (tag)}
                        <span class="border border-line bg-surface px-2 py-[3px] font-mono text-copy">{tag}</span>
                    {/each}
                </span>
            </span>
            <span aria-hidden="true" class="font-mono text-[16px] font-medium text-subtle min-[900px]:pt-[2px]">
                {open ? "−" : "+"}
            </span>
        </button>
    </h2>
    <div id="{id}-panel" hidden={!open}>
        {#if open}
            <div
                class="flex flex-col gap-[14px] border-t border-line p-[14px] min-[900px]:pb-[18px] min-[900px]:pl-[52px] min-[900px]:pr-[18px] min-[900px]:pt-4"
            >
                {#if description}
                    <p class="text-[14px] leading-[1.65] text-copy min-[900px]:max-w-[640px] min-[900px]:text-[15px]">
                        {description}
                    </p>
                {/if}
                {#if thumbnails.length > 0}
                    <div class="grid grid-cols-2 gap-2 min-[900px]:flex min-[900px]:flex-wrap">
                        {#each thumbnails as src, index (src)}
                            <!-- box-content: as in the design, the 1px border sits outside the 16:10 area. -->
                            <button
                                type="button"
                                aria-label="Open {project.title} image {index + 1}"
                                onclick={(event) =>
                                    lightbox.open(project.images, project.title, index, event.currentTarget)}
                                class="box-content aspect-[16/10] cursor-zoom-in overflow-hidden border border-line bg-tint p-0 transition-[border-color] duration-150 hover:border-accent min-[900px]:w-[132px]"
                            >
                                {#if isImage(src)}
                                    <img
                                        {src}
                                        alt=""
                                        loading="lazy"
                                        decoding="async"
                                        class="h-full w-full object-cover"
                                    />
                                {:else}
                                    <video
                                        {src}
                                        muted
                                        playsinline
                                        preload="metadata"
                                        tabindex="-1"
                                        class="h-full w-full object-cover"
                                    ></video>
                                {/if}
                            </button>
                        {/each}
                    </div>
                {/if}
                {#if project.githubLink || project.liveLink}
                    <div class="flex flex-wrap gap-2">
                        {#if project.githubLink}
                            <LinkButton
                                href={project.githubLink}
                                size="lg"
                                class="min-[900px]:px-[10px] min-[900px]:py-[6px]"
                            >
                                GitHub ↗
                            </LinkButton>
                        {/if}
                        {#if project.liveLink}
                            <LinkButton
                                href={project.liveLink}
                                size="lg"
                                class="min-[900px]:px-[10px] min-[900px]:py-[6px]"
                            >
                                {liveLabel} ↗
                            </LinkButton>
                        {/if}
                    </div>
                {/if}
            </div>
        {/if}
    </div>
</article>
