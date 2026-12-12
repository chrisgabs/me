<script lang="ts">
    // import { Button } from "$lib/components/ui/button";
    import { Badge } from "$lib/components/ui/badge";
    import * as Tabs from "$lib/components/ui/tabs";
    import WorkExperience from "$lib/components/WorkExperience.svelte";
    import Experience from "$lib/components/Experience.svelte";
    import Project from "$lib/components/Project.svelte";
    import ProjectViewMore from "$lib/components/ProjectViewMore.svelte";
    import { onMount } from "svelte";
    import SEO from "$lib/components/SEO.svelte";
    import { MapPin } from "lucide-svelte";
    import SocialLinks from "$lib/components/sidebar/SocialLinks.svelte";
    import TechStack from "$lib/components/sidebar/TechStack.svelte";
    import featuredProjectsData from "$lib/content/main-page/projects-showcase/data.json";
    import workExperienceData from "$lib/content/main-page/work-experience/data.json";
    import academicExperienceData from "$lib/content/main-page/academic-experience/data.json";
    import freelanceExperienceData from "$lib/content/main-page/freelance-experience/data.json";
    import type { AcademicExperience, ExperienceEntry, FeaturedProject, WorkEntry } from "$lib/types";

    const featuredProjects: FeaturedProject[] = featuredProjectsData;
    const workExperience: WorkEntry[] = workExperienceData;
    const academicExperience: AcademicExperience = academicExperienceData;
    const freelanceExperience: ExperienceEntry[] = freelanceExperienceData;

    let previouslySelectedElement: HTMLElement | null = null;
    let aboutSectionY: number | null = null;
    let workSectionY: number | null = null;
    let projectsSectionY: number | null = null;
    let writingSectionY: number | null = null;

    let clipboardMenuOpen: boolean = false;

    onMount(async () => {
        aboutSectionY = document.getElementById("about")?.getBoundingClientRect().y!;
        workSectionY = document.getElementById("experience")?.getBoundingClientRect().y!;
        projectsSectionY = document.getElementById("projects")?.getBoundingClientRect().y!;
        writingSectionY = document.getElementById("writing")?.getBoundingClientRect().y!;

        document.addEventListener("scroll", () => {
            updateSelectedMenuItem();
        });

        window.addEventListener("resize", () => {
            updateSelectedMenuItem();
        });

        updateSelectedMenuItem();
    });

    function updateSelectedMenuItem() {
        aboutSectionY = document.getElementById("about")?.getBoundingClientRect().y!;
        workSectionY = document.getElementById("experience")?.getBoundingClientRect().y!;
        projectsSectionY = document.getElementById("projects")?.getBoundingClientRect().y!;
        writingSectionY = document.getElementById("writing")?.getBoundingClientRect().y!;

        const oneThirdsOfScreen: number = window.innerHeight / 3;
        let currentlySelectedElement: HTMLElement | null = null;

        if (aboutSectionY < oneThirdsOfScreen) {
            currentlySelectedElement = document.getElementById("aboutMenuItem");
        }
        if (workSectionY < oneThirdsOfScreen) {
            currentlySelectedElement = document.getElementById("experienceMenuItem");
        }
        if (projectsSectionY < oneThirdsOfScreen) {
            currentlySelectedElement = document.getElementById("projectsMenuItem");
        }
        if (writingSectionY < window.innerHeight - window.innerHeight * 0.1) {
            currentlySelectedElement = document.getElementById("writingMenuItem");
        }

        if (currentlySelectedElement !== null) {
            highlightSelectedSection(previouslySelectedElement, currentlySelectedElement);
            previouslySelectedElement = currentlySelectedElement;
        }
    }

    function scrollToSection(target: MouseEvent, section: string) {
        const elementCoords: DOMRect | undefined = document.getElementById(section)?.getBoundingClientRect();

        if (target.currentTarget instanceof HTMLButtonElement) {
            const childElement = target.currentTarget.children[0] as HTMLElement;
            highlightSelectedSection(previouslySelectedElement as HTMLElement, childElement);
            previouslySelectedElement = childElement;
        }

        if (elementCoords) {
            let offset: number = -96; // in pixels (margin top)

            window.scrollBy({
                top: elementCoords.y + offset,
                left: 0,
                behavior: "smooth",
            });
        }
    }

    function highlightSelectedSection(previouslySelected: HTMLElement | null, currentlySelected: HTMLElement) {
        if (previouslySelected !== null) {
            previouslySelected.classList.remove("w-4");
            previouslySelected.classList.add("w-px");
        }
        currentlySelected.classList.remove("w-px");
        currentlySelected.classList.add("w-4");
    }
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
    <header
        class="flex h-svh w-full items-center text-slate-900 md:sticky md:top-0 md:pt-24 md:pl-auto md:w-fit border-x border-inherit p-8"
    >
        <div class="flex flex-col justify-between min-h-content gap-20 md:pb-28 md:gap-0 md:h-full md:min-w-80">
            <div class="flex flex-col gap-20">
                <div id="heading">
                    <div class="flex mb-2 gap-2">
                        <button
                            on:click={() => {
                                clipboardMenuOpen = true;
                            }}
                        >
                            <Badge variant="secondary" class="flex gap-2 w-fit bg-inherit neo-badge">
                                <div class="relative inline-flex h-2 w-2 rounded-full bg-green-500" />
                                <span class="font-bold">Ready to Connect</span>
                            </Badge>
                        </button>
                        <div title="Philippines" class="flex gap-0.5 items-center">
                            <MapPin size={15} />
                            <span class="font-semibold">PH</span>
                        </div>
                    </div>
                    <!-- <h1 class="text-4xl font-bold tracking-tight sm:text-5xl md:text-4xl"><ruby>Christian <rp>(</rp><rt>sdfasdfklj</rt><rp>)</rp>Bayquen</ruby></h1> -->
                    <h1 class="text-4xl font-bold tracking-tight sm:text-5xl md:text-4xl">Christian Bayquen</h1>
                    <h2 class="mt-2 text-lg font-medium tracking-tight sm:text-xl">Software Enginner at Angkas</h2>
                    <p class="mt-8 max-w-xs leading-normal">
                        I love automation, problem solving, and building meaningful applications with:
                    </p>
                    <TechStack />
                </div>

                <ul class="flex flex-col gap-2 mb-14">
                    <li class="group">
                        <button
                            class="delay-150 w-40 flex flex-row gap-2 items-center"
                            on:click={(e) => scrollToSection(e, "about")}
                        >
                            <div id="aboutMenuItem" class="h-4 w-px bg-slate-800 transition-all group-hover:w-3" />
                            <p class="">About</p>
                        </button>
                    </li>
                    <li class="group">
                        <button
                            class="delay-150 w-40 flex flex-row gap-2 items-center"
                            on:click={(e) => scrollToSection(e, "experience")}
                        >
                            <div id="experienceMenuItem" class="h-4 w-px bg-slate-800 transition-all group-hover:w-3" />
                            <p class="">Work</p>
                        </button>
                    </li>
                    <li class="group">
                        <button
                            class="delay-150 w-40 flex flex-row gap-2 items-center"
                            on:click={(e) => scrollToSection(e, "projects")}
                        >
                            <div id="projectsMenuItem" class="h-4 w-px bg-slate-800 transition-all group-hover:w-3" />
                            <p class="">Projects</p>
                        </button>
                    </li>
                    <li class="group">
                        <button
                            class="delay-150 w-40 flex flex-row gap-2 items-center"
                            on:click={(e) => scrollToSection(e, "writing")}
                        >
                            <div id="writingMenuItem" class="h-4 w-px bg-slate-800 transition-all group-hover:w-3" />
                            <p class="">Writing</p>
                        </button>
                    </li>
                </ul>
            </div>

            <SocialLinks bind:contactMenuOpen={clipboardMenuOpen} />
        </div>
    </header>

    <!-- Content -->
    <div
        id="content"
        class="flex flex-col w-full xl:min-w-[800px] md:pt-24 md:mx-0 md:min lg:max-w-[42rem] border-inherit border-x md:border-r md:border-l-0"
    >
        <section id="about" class="content-section border-t md:pt-0 md:border-t-0">
            <div class="mb-7 w-full">
                <h2 class="font-bold text-2xl">About Me</h2>
            </div>
            <div class="block">
                <figure title="hello :D" class="float-right mb-1 ml-5 mt-1 lg:ml-6">
                    <img
                        src="/about/me.webp"
                        alt={"me"}
                        class="border border-gray-400 h-40 w-40 md:h-44 md:w-44 lg:h-48 lg:w-48 grayscale-[30%] hover:grayscale-[10%] transition-all duration-300"
                    />
                </figure>
                <!-- <p class="mb-4 text-justify leading-relaxed">Greetings! I'm Christian, passionate about tackling challenges, automating processes, and building fun and meaningful applications. I am currently situated in the Philippines, where I find myself developing and maintaining enterprise applications for one of the globe's largest corporations.</p> -->
                <p class="mb-4 text-justify leading-relaxed">
                    Greetings! I'm Christian, passionate about tackling challenges, automating processes, and building
                    fun and meaningful applications. I am currently situated in the Philippines, where I find myself
                    building innovative and scalable software solutions to improve transportation and create job
                    opportunities for the Filipino people.
                </p>
                <p class="mb-4 text-justify leading-relaxed">
                    Since printing out my first Hello World in the command line five years ago, I have been avidly
                    learning and thriving to stay at the forefront of technology. As I've written code to solve problems
                    that my friends and clients have been facing, I realized that my journey in tech is not just a
                    profession but a passion that fuels my curiosity and creativity. Programming isn't just a skill;
                    it's a means of creating amazing things!
                </p>
                <p class="text-justify leading-relaxed">
                    I invite you to connect with me for exciting opportunities to collaborate and create impactful
                    software together.
                </p>
            </div>
        </section>

        <section id="experience" class="content-section">
            <div class="mb-7 w-full">
                <h2 class="font-bold text-2xl">Experience</h2>
            </div>

            <Tabs.Root value="work" class="min-w-auto">
                <Tabs.List class="text-muted-foreground justify-start rounded-none bg-transparent p-0">
                    <Tabs.Trigger
                        value="work"
                        class="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background relative h-9 rounded-none border-b-2 border-b-transparent bg-transparent font-semibold text-muted-foreground shadow-none transition-none data-[state=active]:border-b-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
                        >Work</Tabs.Trigger
                    >
                    <Tabs.Trigger
                        value="school"
                        class="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background relative h-9 rounded-none border-b-2 border-b-transparent bg-transparent font-semibold text-muted-foreground shadow-none transition-none data-[state=active]:border-b-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
                        >Academic</Tabs.Trigger
                    >
                    <Tabs.Trigger
                        value="freelance"
                        class="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background relative h-9 rounded-none border-b-2 border-b-transparent bg-transparent font-semibold text-muted-foreground shadow-none transition-none data-[state=active]:border-b-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
                        >Freelance</Tabs.Trigger
                    >
                </Tabs.List>
                <Tabs.Content value="work">
                    <!-- <div class="mt-3 rounded-sm border shadow-sm p-4"> -->
                    <div class="mt-5">
                        <ol class="flex flex-col">
                            {#each workExperience as experience, index}
                                <WorkExperience
                                    datePeriod={experience["date"]}
                                    title={experience["title"]}
                                    company={experience["company"]}
                                    companyWebsite={experience["companyWebsite"]}
                                    description={experience["description"]}
                                    tags={experience["tags"]}
                                    lastElement={index === workExperience.length - 1}
                                />
                            {/each}
                        </ol>
                    </div>
                </Tabs.Content>
                <Tabs.Content value="school">
                    <div class="flex flex-col gap-4 mt-5">
                        <div class="border-l border-gray-400 pl-4 sm:flex sm:flex-row sm:border-none sm:pl-0">
                            <div
                                class="inline-flex whitespace-nowrap mb-2 sm:w-28 sm:whitespace-normal sm:text-right sm:pr-4 sm:mt-2"
                            >
                                <span class="overflow-auto text-xs font-semibold sm:w-28">Academic Achievements</span>
                            </div>
                            <ol class="flex flex-col gap-4 sm:border-l sm:border-gray-400 sm:pl-4">
                                {#each academicExperience["academicAchievements"] as achievement}
                                    <Experience
                                        title={achievement["title"]}
                                        descriptions={achievement["descriptions"]}
                                        link={achievement["link"]}
                                    />
                                {/each}
                            </ol>
                        </div>
                        <div class="border-l border-gray-400 pl-4 sm:flex sm:flex-row sm:border-none sm:pl-0">
                            <div
                                class="inline-flex whitespace-nowrap mb-2 sm:w-28 sm:whitespace-normal sm:text-right sm:pr-4 sm:mt-2"
                            >
                                <span class="overflow-auto text-xs font-semibold sm:w-28">Research Work</span>
                            </div>
                            <ol class="flex flex-col gap-4 sm:border-l sm:border-gray-400 sm:pl-4">
                                {#each academicExperience["researchWork"] as research}
                                    <Experience
                                        title={research["title"]}
                                        descriptions={research["descriptions"]}
                                        link={research["link"]}
                                    />
                                {/each}
                            </ol>
                        </div>
                    </div>
                </Tabs.Content>
                <Tabs.Content value="freelance">
                    <div class="flex flex-col gap-4 mt-5">
                        <div class="border-l border-gray-400 pl-4 sm:flex sm:flex-row sm:border-none sm:pl-0">
                            <div
                                class="inline-flex whitespace-nowrap mb-2 sm:w-28 sm:whitespace-normal sm:text-right sm:pr-4 sm:mt-2"
                            >
                                <span class="overflow-auto text-xs font-semibold sm:w-28">2022 - 2023</span>
                            </div>
                            <ol class="flex flex-col gap-4 sm:border-l sm:border-gray-400 sm:pl-4">
                                {#each freelanceExperience as freelance}
                                    <Experience
                                        title={freelance["title"]}
                                        descriptions={freelance["descriptions"]}
                                        link={freelance["link"]}
                                    />
                                {/each}
                            </ol>
                        </div>
                    </div>
                </Tabs.Content>
            </Tabs.Root>
        </section>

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

        <section id="writing" class="content-section border-b-0">
            <div class="mb-7 w-full">
                <h2 class="font-bold text-2xl">Writing</h2>
            </div>
            <span>Coming soon, my two cents on all things!</span>
        </section>
    </div>
</div>
