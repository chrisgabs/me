<script lang="ts">
    import * as Tabs from "$lib/components/ui/tabs";
    import WorkExperience from "$lib/components/WorkExperience.svelte";
    import ExperienceGroup from "$lib/components/sections/ExperienceGroup.svelte";
    import workExperienceData from "$lib/content/main-page/work-experience/data.json";
    import academicExperienceData from "$lib/content/main-page/academic-experience/data.json";
    import freelanceExperienceData from "$lib/content/main-page/freelance-experience/data.json";
    import type { AcademicExperience, ExperienceEntry, WorkItem } from "$lib/types";
    import { visibleItems } from "$lib/content/visibleItems";

    // The WorkItem annotation checks the JSON shape; "art" is widened to string by the JSON import.
    const workExperience = visibleItems(workExperienceData as WorkItem[]);
    const academicExperience: AcademicExperience = academicExperienceData;
    const freelanceExperience: ExperienceEntry[] = freelanceExperienceData;
</script>

<section id="work" class="content-section">
    <div class="mb-7 w-full">
        <h2 class="font-bold text-2xl">Experience</h2>
    </div>

    <Tabs.Root value="work" class="min-w-auto">
        <Tabs.List class="text-muted-foreground justify-start rounded-none bg-transparent p-0">
            <Tabs.Trigger
                value="work"
                class="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background relative h-9 rounded-none border-b-2 border-b-transparent bg-transparent font-semibold text-muted-foreground shadow-none transition-none data-[state=active]:border-b-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
            >
                Work
            </Tabs.Trigger>
            <Tabs.Trigger
                value="school"
                class="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background relative h-9 rounded-none border-b-2 border-b-transparent bg-transparent font-semibold text-muted-foreground shadow-none transition-none data-[state=active]:border-b-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
            >
                Academic
            </Tabs.Trigger>
            <Tabs.Trigger
                value="freelance"
                class="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=active]:bg-background relative h-9 rounded-none border-b-2 border-b-transparent bg-transparent font-semibold text-muted-foreground shadow-none transition-none data-[state=active]:border-b-primary data-[state=active]:text-foreground data-[state=active]:shadow-none"
            >
                Freelance
            </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value="work">
            <!-- <div class="mt-3 rounded-sm border shadow-sm p-4"> -->
            <div class="mt-5">
                <ol class="flex flex-col">
                    {#each workExperience as experience, index}
                        <WorkExperience
                            datePeriod="{experience.start} — {experience.end}"
                            title={experience.role}
                            company={experience.company}
                            companyWebsite={experience.url}
                            description={experience.bullets.map((bullet) => bullet.text).join(" ")}
                            tags={experience["tags"]}
                            lastElement={index === workExperience.length - 1}
                        />
                    {/each}
                </ol>
            </div>
        </Tabs.Content>
        <Tabs.Content value="school">
            <div class="flex flex-col gap-4 mt-5">
                <ExperienceGroup label="Academic Achievements" items={academicExperience["academicAchievements"]} />
                <ExperienceGroup label="Research Work" items={academicExperience["researchWork"]} />
            </div>
        </Tabs.Content>
        <Tabs.Content value="freelance">
            <div class="flex flex-col gap-4 mt-5">
                <ExperienceGroup label="2022 - 2023" items={freelanceExperience} />
            </div>
        </Tabs.Content>
    </Tabs.Root>
</section>
