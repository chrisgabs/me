<script lang="ts">
    import { onMount } from "svelte";
    import { createScrollSpy } from "$lib/scrollSpy";

    // Nav items: the section each one scrolls to and the id of its highlight marker.
    const navItems: { section: string; label: string; markerId: string }[] = [
        { section: "about", label: "About", markerId: "aboutMenuItem" },
        { section: "experience", label: "Work", markerId: "experienceMenuItem" },
        { section: "projects", label: "Projects", markerId: "projectsMenuItem" },
        { section: "writing", label: "Writing", markerId: "writingMenuItem" },
    ];

    // A section is reached once its top passes 1/3 of the viewport; Writing (the last, short section)
    // once its top passes 90%.
    const oneThird = (viewportHeight: number) => viewportHeight / 3;
    const spy = createScrollSpy([
        { id: "about", limit: oneThird },
        { id: "experience", limit: oneThird },
        { id: "projects", limit: oneThird },
        { id: "writing", limit: (h) => h - h * 0.1 },
    ]);
    const activeSection = spy.active;

    onMount(() => spy.start());

    function scrollToSection(section: string) {
        const elementCoords: DOMRect | undefined = document.getElementById(section)?.getBoundingClientRect();

        spy.setActive(section);

        if (elementCoords) {
            let offset: number = -96; // in pixels (margin top)

            window.scrollBy({
                top: elementCoords.y + offset,
                left: 0,
                behavior: "smooth",
            });
        }
    }
</script>

<ul class="flex flex-col gap-2 mb-14">
    {#each navItems as item (item.section)}
        <li class="group">
            <button
                class="delay-150 w-40 flex flex-row gap-2 items-center"
                onclick={() => scrollToSection(item.section)}
            >
                <div
                    id={item.markerId}
                    class="h-4 {$activeSection === item.section
                        ? 'w-4'
                        : 'w-px'} bg-slate-800 transition-all group-hover:w-3"
                ></div>
                <p class="">{item.label}</p>
            </button>
        </li>
    {/each}
</ul>
