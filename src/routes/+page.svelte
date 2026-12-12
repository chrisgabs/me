<script lang="ts">
    // import { Button } from "$lib/components/ui/button";
    import SEO from "$lib/components/SEO.svelte";
    import Sidebar from "$lib/components/sidebar/Sidebar.svelte";
    import AboutSection from "$lib/components/sections/AboutSection.svelte";
    import ExperienceSection from "$lib/components/sections/ExperienceSection.svelte";
    import ProjectsSection from "$lib/components/sections/ProjectsSection.svelte";
</script>

<SEO
    title="Christian Bayquen"
    description="Welcome to my personal website! Dive into a self-documentation of my career, where I showcase my personal projects, share insights from my professional endeavors, and express my thoughts through articles on various topics. Join me as I navigate through the ever-evolving landscape of technology and innovation."
    keywords="Christian Bayquen, developer, software engineer, portfolio, projects, programming, coding, web development"
    url="https://cbayquen.com"
/>

<div
    class="flex flex-col w-fit h-fit px-3 xs:px-6 md:px-10 sm:max-w-2xl sm:mx-auto md:flex-row md:max-w-full md:mx-0 lg:mx-auto lg:justify-between xl:px-20 border-gray-400"
>
    <Sidebar />

    <!-- Content -->
    <div
        id="content"
        class="flex flex-col w-full xl:min-w-[800px] md:pt-24 md:mx-0 md:min lg:max-w-[42rem] border-inherit border-x md:border-r md:border-l-0"
    >
        <AboutSection />

        <ExperienceSection />

        <ProjectsSection />

        <section id="writing" class="content-section border-b-0">
            <div class="mb-7 w-full">
                <h2 class="font-bold text-2xl">Writing</h2>
            </div>
            <span>Coming soon, my two cents on all things!</span>
        </section>
    </div>
</div>
