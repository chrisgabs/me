<!-- Dev-only scratch page: every Blueprint primitive at rest (hover them to check the accent state). -->
<script lang="ts">
    import CornerMarks from "$lib/components/blueprint/CornerMarks.svelte";
    import LinkButton from "$lib/components/blueprint/LinkButton.svelte";
    import SectionHeader from "$lib/components/blueprint/SectionHeader.svelte";
    import StatusBadge from "$lib/components/blueprint/StatusBadge.svelte";
    import Tag from "$lib/components/blueprint/Tag.svelte";
</script>

<main class="mx-auto flex max-w-3xl flex-col gap-10 bg-paper p-10 leading-[normal] text-ink">
    <section data-probe="badge"><StatusBadge /></section>

    <section data-probe="tags" class="flex flex-wrap gap-[6px]">
        <Tag>Golang</Tag><Tag>Java</Tag><Tag>Python</Tag><Tag>JavaScript</Tag><Tag>SQL</Tag>
    </section>

    <section data-probe="buttons" class="flex flex-wrap gap-2">
        <LinkButton href="/resume_bayquen.pdf">Resume</LinkButton>
        <LinkButton href="https://github.com/chrisgabs">GitHub</LinkButton>
    </section>

    <section data-probe="buttons-lg" class="flex flex-wrap items-start gap-2">
        <LinkButton size="lg" href="#">View all 19 projects →</LinkButton>
        <LinkButton size="lg">Button element</LinkButton>
    </section>

    <section data-probe="header">
        <SectionHeader number="01" label="About" class="mb-7" />
    </section>

    <section data-probe="corners">
        <div class="relative h-40 w-60 border border-ink bg-surface">
            <CornerMarks />
            <div class="flex flex-wrap gap-2 p-4">
                <LinkButton surface={false} href="https://github.com/chrisgabs/tictactoe2">GitHub</LinkButton>
                <LinkButton surface={false} href="https://game.cbayquen.com">Live demo</LinkButton>
            </div>
        </div>
    </section>
</main>
