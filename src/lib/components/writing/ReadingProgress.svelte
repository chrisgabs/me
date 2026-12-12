<!-- The 3px reading-progress bar stuck to the top of a post (post.dc.html): accent fill over a hairline
     track, as wide as the share of the page scrolled. Decorative: hidden from assistive tech. -->
<script lang="ts">
    import { onMount } from "svelte";

    let progress = $state(0);

    onMount(() => {
        let frame = 0;
        const measure = () => {
            frame = 0;
            const doc = document.scrollingElement ?? document.documentElement;
            const max = Math.max(1, doc.scrollHeight - window.innerHeight);
            progress = Math.min(100, Math.max(0, Math.round((doc.scrollTop / max) * 100)));
        };
        const schedule = () => {
            if (frame === 0) frame = requestAnimationFrame(measure);
        };
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        measure();
        return () => {
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            cancelAnimationFrame(frame);
        };
    });
</script>

<div aria-hidden="true" class="sticky top-0 z-20 h-[3px] bg-line">
    <div class="h-[3px] bg-accent" style:width="{progress}%"></div>
</div>
