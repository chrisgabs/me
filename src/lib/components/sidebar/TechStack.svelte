<script lang="ts">
    import type { ComponentType } from "svelte";
    import GoIcon from "$lib/components/icons/tech/GoIcon.svelte";
    import SvelteIcon from "$lib/components/icons/tech/SvelteIcon.svelte";
    import PythonIcon from "$lib/components/icons/tech/PythonIcon.svelte";
    import JavaScriptIcon from "$lib/components/icons/tech/JavaScriptIcon.svelte";
    import JavaIcon from "$lib/components/icons/tech/JavaIcon.svelte";
    import PostgresIcon from "$lib/components/icons/tech/PostgresIcon.svelte";

    interface Tech {
        /** Shown as the hover tooltip. */
        title: string;
        icon: ComponentType;
    }

    const techStack: Tech[] = [
        { title: "Golang", icon: GoIcon },
        { title: "SvelteKit", icon: SvelteIcon },
        { title: "Python", icon: PythonIcon },
        { title: "Javascript/Typescript", icon: JavaScriptIcon },
        { title: "Java", icon: JavaIcon },
        { title: "PostgreSQL", icon: PostgresIcon },
    ];
</script>

<ul class="flex mt-5 gap-4">
    {#each techStack as tech (tech.title)}
        <li title={tech.title}>
            <svelte:component this={tech.icon} />
        </li>
    {/each}
</ul>
