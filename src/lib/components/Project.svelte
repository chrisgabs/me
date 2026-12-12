<script lang="ts">
    import { Badge } from "$lib/components/ui/badge";
    import Gallery from "$lib/components/utility/gallery.svelte";
    import ProjectStructuredData from "$lib/components/ProjectStructuredData.svelte";

    interface Props {
        title?: string;
        images?: string[];
        description?: string;
        tags?: string[];
        githubLink?: string;
        liveLink?: string;
        galleryIsExpandable?: boolean;
        datePublished?: string;
    }

    let {
        title = "title",
        images = [],
        description = "description",
        tags = [],
        githubLink = "",
        liveLink = "",
        galleryIsExpandable = true,
        datePublished = "",
    }: Props = $props();
</script>

<ProjectStructuredData
    {title}
    {description}
    imageUrl={images.length > 0 ? images[0] : ""}
    technologies={tags}
    githubUrl={githubLink}
    demoUrl={liveLink}
    {datePublished}
/>

<li>
    <div
        class="flex flex-col justify-between p-4 border-l border-t border-b-2 border-r-2 border-gray-400 max-w-xl md:min-h-[29rem] xl:max-w-xs lg:snap-center"
    >
        <!-- <div class="flex flex-col gap-1 p-4 border shadow-md max-w-xl lg:max-w-xs lg:snap-center"> -->
        <div class="flex flex-col gap-1">
            <h3 class="mb-3">
                <span class="inline-flex font-bold text-lg">
                    {title}
                </span>
            </h3>

            <Gallery {images} class="mb-2 border-gray-400" {galleryIsExpandable} />

            <ul class="flex gap-2 mb-3 flex-wrap">
                {#each tags as tag}
                    <li><Badge variant="secondary" class="neo-badge">{tag}</Badge></li>
                {/each}
            </ul>
            <p class="leading-relaxed mb-2 text-sm tracking-wide">{description}</p>
        </div>

        <div class="flex gap-3">
            {#if githubLink !== ""}
                <a
                    href={githubLink}
                    target="_blank"
                    class="link after:ml-1 font-semibold text-sm hover:underline underline-offset-4"
                >
                    Github
                </a>
            {/if}
            {#if liveLink !== ""}
                <a
                    href={liveLink}
                    target="_blank"
                    class="link after:ml-1 font-semibold text-sm hover:underline underline-offset-4"
                >
                    Live Demo
                </a>
            {/if}
        </div>
    </div>
</li>
