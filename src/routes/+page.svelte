<script lang="ts">
    // import { Button } from "$lib/components/ui/button";
    import { Badge } from "$lib/components/ui/badge";
    import * as Tabs from "$lib/components/ui/tabs";
    import WorkExperience from "$lib/components/WorkExperience.svelte";
    import Experience from "$lib/components/Experience.svelte";
    import Project from "$lib/components/Project.svelte";
    import ProjectViewMore from "$lib/components/ProjectViewMore.svelte";
    import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
    import { Separator } from "$lib/components/ui/separator";
    import { onMount } from "svelte";
    import SEO from "$lib/components/SEO.svelte";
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

    let copiedToClipboard: boolean = false;
    let clipboardMenuOpen: boolean = false;

    $: {
        if (!clipboardMenuOpen) {
            copiedToClipboard = false;
        }
    }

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

    function copyTextToClipboard(text: string) {
        try {
            navigator.clipboard.writeText(text).then(() => {
                copiedToClipboard = true;
            });
            return true;
        } catch (error) {
            console.error("Error copying text to clipboard:", error);
            return false;
        }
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
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="15"
                                height="15"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                class="lucide lucide-map-pin"
                                ><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle
                                    cx="12"
                                    cy="10"
                                    r="3"
                                /></svg
                            >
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

            <div class="text-sm md:text-xs">
                <ul class="flex items-center mt-4 gap-4">
                    <li>
                        <a
                            href="/resume_bayquen.pdf"
                            target="_blank"
                            rel="noopener noreferrer"
                            class="flex items-center gap-1"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="18"
                                height="18"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                class="lucide lucide-file-user-icon lucide-file-user"
                                ><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M15 18a3 3 0 1 0-6 0" /><path
                                    d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z"
                                /><circle cx="12" cy="13" r="2" /></svg
                            >
                            <span>Resume</span>
                        </a>
                    </li>
                    <li>
                        <a href="https://github.com/chrisgabs" target="_blank" class="flex items-center gap-1">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                class="lucide lucide-github"
                                ><path
                                    d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"
                                /><path d="M9 18c-4.51 2-5-2-7-2" /></svg
                            >
                            <!-- <svg xmlns="http://www.w3.org/2000/svg" height="18" width="15.75" viewBox="0 0 448 512">!Font Awesome Free 6.5.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2024 Fonticons, Inc.<path d="M448 96c0-35.3-28.7-64-64-64H64C28.7 32 0 60.7 0 96V416c0 35.3 28.7 64 64 64H384c35.3 0 64-28.7 64-64V96zM265.8 407.7c0-1.8 0-6 .1-11.6c.1-11.4 .1-28.8 .1-43.7c0-15.6-5.2-25.5-11.3-30.7c37-4.1 76-9.2 76-73.1c0-18.2-6.5-27.3-17.1-39c1.7-4.3 7.4-22-1.7-45c-13.9-4.3-45.7 17.9-45.7 17.9c-13.2-3.7-27.5-5.6-41.6-5.6s-28.4 1.9-41.6 5.6c0 0-31.8-22.2-45.7-17.9c-9.1 22.9-3.5 40.6-1.7 45c-10.6 11.7-15.6 20.8-15.6 39c0 63.6 37.3 69 74.3 73.1c-4.8 4.3-9.1 11.7-10.6 22.3c-9.5 4.3-33.8 11.7-48.3-13.9c-9.1-15.8-25.5-17.1-25.5-17.1c-16.2-.2-1.1 10.2-1.1 10.2c10.8 5 18.4 24.2 18.4 24.2c9.7 29.7 56.1 19.7 56.1 19.7c0 9 .1 21.7 .1 30.6c0 4.8 .1 8.6 .1 10c0 4.3-3 9.5-11.5 8C106 393.6 59.8 330.8 59.8 257.4c0-91.8 70.2-161.5 162-161.5s166.2 69.7 166.2 161.5c.1 73.4-44.7 136.3-110.7 158.3c-8.4 1.5-11.5-3.7-11.5-8zm-90.5-54.8c-.2-1.5 1.1-2.8 3-3.2c1.9-.2 3.7 .6 3.9 1.9c.3 1.3-1 2.6-3 3c-1.9 .4-3.7-.4-3.9-1.7zm-9.1 3.2c-2.2 .2-3.7-.9-3.7-2.4c0-1.3 1.5-2.4 3.5-2.4c1.9-.2 3.7 .9 3.7 2.4c0 1.3-1.5 2.4-3.5 2.4zm-14.3-2.2c-1.9-.4-3.2-1.9-2.8-3.2s2.4-1.9 4.1-1.5c2 .6 3.3 2.1 2.8 3.4c-.4 1.3-2.4 1.9-4.1 1.3zm-12.5-7.3c-1.5-1.3-1.9-3.2-.9-4.1c.9-1.1 2.8-.9 4.3 .6c1.3 1.3 1.8 3.3 .9 4.1c-.9 1.1-2.8 .9-4.3-.6zm-8.5-10c-1.1-1.5-1.1-3.2 0-3.9c1.1-.9 2.8-.2 3.7 1.3c1.1 1.5 1.1 3.3 0 4.1c-.9 .6-2.6 0-3.7-1.5zm-6.3-8.8c-1.1-1.3-1.3-2.8-.4-3.5c.9-.9 2.4-.4 3.5 .6c1.1 1.3 1.3 2.8 .4 3.5c-.9 .9-2.4 .4-3.5-.6zm-6-6.4c-1.3-.6-1.9-1.7-1.5-2.6c.4-.6 1.5-.9 2.8-.4c1.3 .7 1.9 1.8 1.5 2.6c-.4 .9-1.7 1.1-2.8 .4z"/></svg> -->
                            <span>Github</span>
                        </a>
                    </li>
                    <li>
                        <a
                            href="https://www.linkedin.com/in/christian-bayquen/"
                            target="_blank"
                            class="flex items-center gap-1"
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                class="lucide lucide-linkedin"
                                ><path
                                    d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"
                                /><rect width="4" height="12" x="2" y="9" /><circle cx="4" cy="4" r="2" /></svg
                            >
                            <!-- <svg xmlns="http://www.w3.org/2000/svg" height="18" width="15.75" viewBox="0 0 448 512">!Font Awesome Free 6.5.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license/free Copyright 2024 Fonticons, Inc.<path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z"/></svg> -->
                            <span>LinkedIn</span>
                        </a>
                    </li>
                    <li>
                        <DropdownMenu.Root bind:open={clipboardMenuOpen} preventScroll={false} closeOnItemClick={false}>
                            <DropdownMenu.Trigger id="email-trigger" class="flex items-center gap-1">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="17"
                                    height="17"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="2"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    class="lucide lucide-mail"
                                    ><rect width="20" height="16" x="2" y="4" rx="2" /><path
                                        d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"
                                    /></svg
                                >
                                <span>Email</span>
                            </DropdownMenu.Trigger>
                            <DropdownMenu.Content
                                side="top"
                                sideOffset={10}
                                class="flex flex-col gap-1 shadow-none border-slate-500 rounded-none"
                            >
                                <DropdownMenu.Label><span id="email">cbayquen.dev@gmail.com</span></DropdownMenu.Label>
                                <Separator class="bg-slate-500"></Separator>
                                <DropdownMenu.Item>
                                    <a
                                        href="mailto:cbayquen.dev@gmail.com?subject=Let's Connect!"
                                        class="flex gap-2 items-center w-full"
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            width="16"
                                            height="16"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            stroke-width="2"
                                            stroke-linecap="round"
                                            stroke-linejoin="round"
                                            class="lucide lucide-mail-plus"
                                            ><path d="M22 13V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v12c0 1.1.9 2 2 2h8" /><path
                                                d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"
                                            /><path d="M19 16v6" /><path d="M16 19h6" /></svg
                                        >
                                        Open in email app
                                    </a>
                                </DropdownMenu.Item>
                                <DropdownMenu.Item>
                                    <button
                                        on:click={() => copyTextToClipboard("cbayquen.dev@gmail.com")}
                                        class="flex gap-2 items-center w-full {copiedToClipboard
                                            ? 'text-green-700'
                                            : ''}"
                                    >
                                        {#if copiedToClipboard}
                                            <!-- <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-clipboard-check"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg> -->
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2"
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                class="lucide lucide-check"><path d="M20 6 9 17l-5-5" /></svg
                                            >
                                            Copied to cliboard
                                        {:else}
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                stroke-width="2"
                                                stroke-linecap="round"
                                                stroke-linejoin="round"
                                                class="lucide lucide-clipboard-copy"
                                                ><rect width="8" height="4" x="8" y="2" rx="1" ry="1" /><path
                                                    d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
                                                /><path d="M16 4h2a2 2 0 0 1 2 2v4" /><path d="M21 14H11" /><path
                                                    d="m15 10-4 4 4 4"
                                                /></svg
                                            >
                                            Copy to clipboard
                                        {/if}
                                    </button>
                                </DropdownMenu.Item>
                            </DropdownMenu.Content>
                        </DropdownMenu.Root>
                    </li>
                </ul>
            </div>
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
