<script lang="ts">
    import { resolve } from "$app/paths";
    import LinkButton from "$lib/components/blueprint/LinkButton.svelte";
    import SectionHeader from "$lib/components/blueprint/SectionHeader.svelte";
    import ProjectCard from "$lib/components/projects/ProjectCard.svelte";
    import archiveData from "$lib/content/projects-archive/data.json";
    import featuredData from "$lib/content/main-page/projects-showcase/data.json";
    import { visibleItems } from "$lib/content/visibleItems";
    import type { ArchiveProject, FeaturedProject } from "$lib/types";

    let { number, heading }: { number: string; heading: string } = $props();

    const featured = visibleItems<FeaturedProject>(featuredData);
    const archiveCount = visibleItems<ArchiveProject>(archiveData.data).length;
</script>

<section id="projects" class="px-5 py-12 min-[900px]:px-[clamp(20px,4vw,48px)]">
    <SectionHeader {number} label={heading} class="mb-8" />
    <ul class="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
        {#each featured as project, index (project.title)}
            <li><ProjectCard {project} number={index + 1} /></li>
        {/each}
    </ul>
    <LinkButton href={resolve("/projects")} size="lg" class="mt-7">View all {archiveCount} projects →</LinkButton>
</section>
