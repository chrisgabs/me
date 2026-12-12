<script lang="ts">
    import SidebarHeading from "$lib/components/sidebar/SidebarHeading.svelte";
    import SidebarNav from "$lib/components/sidebar/SidebarNav.svelte";
    import SocialLinks from "$lib/components/sidebar/SocialLinks.svelte";

    // The email menu lives in SocialLinks, but the heading's badge can open it too.
    let contactMenuOpen: boolean = $state(false);
</script>

<header
    class="flex h-svh w-full items-center text-slate-900 md:sticky md:top-0 md:pt-24 md:pl-auto md:w-fit border-x border-inherit p-8"
>
    <div class="flex flex-col justify-between min-h-content gap-20 md:pb-28 md:gap-0 md:h-full md:min-w-80">
        <div class="flex flex-col gap-20">
            <SidebarHeading onconnect={() => (contactMenuOpen = true)} />

            <SidebarNav />
        </div>

        <SocialLinks bind:contactMenuOpen />
    </div>
</header>
