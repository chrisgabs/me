<!--
    Left pane. 900px and up: sticky, full viewport height, identity and nav at the top and the link
    buttons pinned to the bottom (scrolls internally on very short windows).
    Below 900px: a full-width top block that scrolls with the page; the nav moves to MobileNav.
-->
<script lang="ts">
    import StatusBadge from "$lib/components/blueprint/StatusBadge.svelte";
    import SideNav from "$lib/components/layout/SideNav.svelte";
    import SidebarLinks from "$lib/components/layout/SidebarLinks.svelte";
    import TechStackSummary from "$lib/components/layout/TechStackSummary.svelte";
    import type { ScrollSpy } from "$lib/navigation/scrollSpy.svelte";
    import type { SectionId } from "$lib/navigation/sections";

    let { spy }: { spy: ScrollSpy<SectionId> } = $props();
</script>

<header
    class="basis-full border-b border-ink px-5 py-7 min-[900px]:sticky min-[900px]:top-0 min-[900px]:flex min-[900px]:h-screen min-[900px]:h-svh min-[900px]:max-w-[320px] min-[900px]:flex-[1_1_280px] min-[900px]:flex-col min-[900px]:justify-between min-[900px]:gap-12 min-[900px]:self-start min-[900px]:overflow-y-auto min-[900px]:border-b-0 min-[900px]:border-r min-[900px]:px-7 min-[900px]:pb-8 min-[900px]:pt-14"
>
    <div>
        <StatusBadge class="mb-[22px] min-[900px]:mb-7" />
        <h1 class="text-[40px] font-bold leading-[1.05] tracking-[-0.03em]">Christian<br />Bayquen</h1>
        <p class="mt-3 text-[16px] font-medium leading-[1.4] min-[900px]:mt-[14px]">Software Engineer at Angkas</p>
        <p class="mt-[6px] font-mono text-[12px] font-normal leading-[normal] text-subtle">Philippines · PH</p>
        <TechStackSummary class="mt-[22px] gap-[14px] min-[900px]:mt-[26px] min-[900px]:gap-4" />
        <SideNav {spy} class="mt-10 hidden min-[900px]:flex" />
    </div>
    <SidebarLinks class="mt-6 min-[900px]:mt-0" />
</header>
