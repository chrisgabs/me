<!-- Resume, GitHub, LinkedIn and Email buttons. Pinned to the bottom of the sidebar at 900px and up. -->
<script lang="ts">
    import LinkButton from "$lib/components/blueprint/LinkButton.svelte";
    import EmailMenu from "$lib/components/layout/EmailMenu.svelte";
    import { cn } from "$lib/utils";

    let { class: className }: { class?: string } = $props();

    // Below 900px the buttons are larger touch targets (8/12px padding, 38px tall).
    const sizing = "max-[899px]:min-h-[38px] max-[899px]:px-3 max-[899px]:py-2";
</script>

<div class={cn("flex flex-wrap gap-2", className)}>
    <LinkButton class={sizing} href="/resume_bayquen.pdf" target="_blank" rel="noopener noreferrer">Resume</LinkButton>
    <LinkButton class={sizing} href="https://github.com/chrisgabs">GitHub</LinkButton>
    <LinkButton class={sizing} href="https://www.linkedin.com/in/christian-bayquen/">LinkedIn</LinkButton>
    <EmailMenu triggerClass={sizing} />
</div>
