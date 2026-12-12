<script lang="ts">
    import SectionHeader from "$lib/components/blueprint/SectionHeader.svelte";
    import Timeline from "$lib/components/experience/Timeline.svelte";
    import TimelineEntry from "$lib/components/experience/TimelineEntry.svelte";
    import TimelineGroup from "$lib/components/experience/TimelineGroup.svelte";
    import WorkEntry from "$lib/components/experience/WorkEntry.svelte";
    import academicData from "$lib/content/main-page/academic-experience/data.json";
    import freelanceData from "$lib/content/main-page/freelance-experience/data.json";
    import workData from "$lib/content/main-page/work-experience/data.json";
    import { visibleItems } from "$lib/content/visibleItems";
    import type { AcademicExperience, TimelineItem, WorkItem } from "$lib/types";
    import { cn } from "$lib/utils";

    let { number, heading }: { number: string; heading: string } = $props();

    // content.test.ts checks these files against the types ("art" is a plain string in the JSON import).
    const work = visibleItems(workData as WorkItem[]);
    const academic: AcademicExperience = academicData;
    const freelance = visibleItems<TimelineItem>(freelanceData);

    const TABS = [
        { id: "work", label: "Work" },
        { id: "academic", label: "Academic" },
        { id: "freelance", label: "Freelance" },
    ] as const;
    type TabId = (typeof TABS)[number]["id"];

    let selected: TabId = $state("work");
    let tabButtons: HTMLButtonElement[] = $state([]);

    /** Arrow keys move between tabs (wrapping), Home and End jump; the focused tab is selected. */
    function onKeydown(event: KeyboardEvent, index: number) {
        const last = TABS.length - 1;
        const next =
            event.key === "ArrowRight"
                ? index === last
                    ? 0
                    : index + 1
                : event.key === "ArrowLeft"
                  ? index === 0
                      ? last
                      : index - 1
                  : event.key === "Home"
                    ? 0
                    : event.key === "End"
                      ? last
                      : -1;
        if (next === -1) return;
        event.preventDefault();
        selected = TABS[next].id;
        tabButtons[next]?.focus();
    }
</script>

<section id="work" class="px-5 py-12 min-[900px]:px-[clamp(20px,4vw,48px)]">
    <SectionHeader {number} label={heading} class="mb-8" />

    <div
        role="tablist"
        aria-label="Experience"
        class="-mt-2 mb-7 flex border-b border-line font-mono text-[12px] font-medium uppercase leading-[normal] tracking-[.06em] min-[900px]:mb-8"
    >
        {#each TABS as tab, index (tab.id)}
            {@const active = selected === tab.id}
            <button
                bind:this={tabButtons[index]}
                type="button"
                role="tab"
                id="tab-{tab.id}"
                aria-selected={active}
                aria-controls="panel-{tab.id}"
                tabindex={active ? 0 : -1}
                onclick={() => (selected = tab.id)}
                onkeydown={(event) => onKeydown(event, index)}
                class={cn(
                    "-mb-px mr-5 border-b-2 py-[10px] uppercase",
                    active ? "border-accent text-accent" : "border-transparent text-subtle",
                )}
            >
                {tab.label}
            </button>
        {/each}
    </div>

    <!-- All panels stay in the page (for search engines and find-in-page); only the selected one shows. -->
    <div role="tabpanel" id="panel-work" aria-labelledby="tab-work" hidden={selected !== "work"}>
        <Timeline class="gap-10">
            {#each work as item (item.company)}
                <WorkEntry {item} />
            {/each}
        </Timeline>
    </div>

    <div role="tabpanel" id="panel-academic" aria-labelledby="tab-academic" hidden={selected !== "academic"}>
        <div class="flex flex-col gap-11">
            <TimelineGroup label="Academic achievements" items={visibleItems(academic.academicAchievements)} />
            <TimelineGroup label="Research work" items={visibleItems(academic.researchWork)} />
        </div>
    </div>

    <div role="tabpanel" id="panel-freelance" aria-labelledby="tab-freelance" hidden={selected !== "freelance"}>
        <Timeline>
            {#each freelance as item (item.title)}
                <TimelineEntry {item} />
            {/each}
        </Timeline>
    </div>
</section>
