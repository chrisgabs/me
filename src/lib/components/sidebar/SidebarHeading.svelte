<script lang="ts">
    import { createEventDispatcher } from "svelte";
    import { MapPin } from "lucide-svelte";
    import { Badge } from "$lib/components/ui/badge";
    import TechStack from "$lib/components/sidebar/TechStack.svelte";

    /** "connect": the "Ready to Connect" badge was clicked (the sidebar opens the email menu). */
    const dispatch = createEventDispatcher<{ connect: void }>();
</script>

<div id="heading">
    <div class="flex mb-2 gap-2">
        <button
            on:click={() => {
                dispatch("connect");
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
