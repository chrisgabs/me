<script lang="ts">
    import { resolve } from "$app/paths";
    import { page } from "$app/stores";
    import SEO from "$lib/components/SEO.svelte";
    import LinkButton from "$lib/components/blueprint/LinkButton.svelte";
</script>

<SEO
    title="Page Not Found - Christian Bayquen"
    description="Sorry, the page you are looking for does not exist."
    type="website"
    url="https://cbayquen.com"
/>

<main class="flex min-h-screen flex-col items-center justify-center px-5 text-center font-sans text-ink">
    <p class="font-mono text-[12px] font-medium uppercase tracking-[.08em] text-accent">[{$page.status}]</p>
    <h1 class="mt-4 text-[40px] font-bold leading-[1.05] tracking-[-0.03em]">
        {$page.error?.message || "Not Found"}
    </h1>
    <p class="mt-4 text-[16px] leading-[1.65] text-copy">Sorry, the page you're looking for doesn't exist.</p>
    <LinkButton href={resolve("/")} size="lg" class="mt-8">← Return home</LinkButton>
</main>
