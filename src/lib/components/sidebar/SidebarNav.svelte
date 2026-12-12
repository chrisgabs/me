<script lang="ts">
    import { onMount } from "svelte";

    // Nav items: the section each one scrolls to and the id of its highlight marker.
    const navItems: { section: string; label: string; markerId: string }[] = [
        { section: "about", label: "About", markerId: "aboutMenuItem" },
        { section: "experience", label: "Work", markerId: "experienceMenuItem" },
        { section: "projects", label: "Projects", markerId: "projectsMenuItem" },
        { section: "writing", label: "Writing", markerId: "writingMenuItem" },
    ];

    let previouslySelectedElement: HTMLElement | null = null;
    let aboutSectionY: number | null = null;
    let workSectionY: number | null = null;
    let projectsSectionY: number | null = null;
    let writingSectionY: number | null = null;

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

<ul class="flex flex-col gap-2 mb-14">
    {#each navItems as item (item.section)}
        <li class="group">
            <button
                class="delay-150 w-40 flex flex-row gap-2 items-center"
                on:click={(e) => scrollToSection(e, item.section)}
            >
                <div id={item.markerId} class="h-4 w-px bg-slate-800 transition-all group-hover:w-3" />
                <p class="">{item.label}</p>
            </button>
        </li>
    {/each}
</ul>
