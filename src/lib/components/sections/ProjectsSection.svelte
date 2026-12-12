<script lang="ts">
    import Project from "$lib/components/Project.svelte";
    import ProjectViewMore from "$lib/components/ProjectViewMore.svelte";
    import featuredProjectsData from "$lib/content/main-page/projects-showcase/data.json";
    import { visibleItems } from "$lib/content/visibleItems";
    import type { FeaturedProject } from "$lib/types";

    const featuredProjects = visibleItems<FeaturedProject>(featuredProjectsData);
</script>

<section id="projects" class="content-section">
    <div class="mb-7 w-full">
        <h2 class="font-bold text-2xl">Featured Projects</h2>
    </div>
    <div>
        <!-- <ol class="section-with-scrollbar flex flex-col gap-6 lg:flex-row lg:overflow-hidden lg:snap-x lg:pb-2 lg:hover:overflow-x-auto"> -->
        <ol class="flex flex-col gap-6 xl:flex-row xl:flex-wrap xl:items-start">
            {#each featuredProjects as project}
                <Project
                    title={project["title"]}
                    images={project["images"]}
                    description={project["description"]}
                    tags={project["tags"]}
                    githubLink={project["githubLink"]}
                    liveLink={project["liveLink"]}
                    galleryIsExpandable={project["galleryExpandable"]}
                />
                <!-- content here -->
            {/each}
            <ProjectViewMore />
        </ol>
    </div>
</section>
