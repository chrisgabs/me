<!--
    Project image and video carousel (embla) for the home page cards. Fills its container: give it a
    size, e.g. the card's 16:10 area. It is a button: clicking opens the shared lightbox at the slide
    shown (REDESIGN_PLAN 2.3).
-->
<script lang="ts">
    import { autoplayWhenVisible } from "$lib/actions/autoplayWhenVisible";
    import * as Carousel from "$lib/components/ui/carousel/index.js";
    import type { CarouselAPI } from "$lib/components/ui/carousel/context.js";
    import { lightbox } from "$lib/components/lightbox/lightbox.svelte";
    import { isImage } from "$lib/media";
    import { cn } from "$lib/utils";

    interface Props {
        images?: string[];
        /** Names the project in labels, alt text and the lightbox title. */
        title?: string;
        /** Load the first slide right away at high priority (for a gallery that is the page's largest image). */
        priority?: boolean;
        class?: string;
    }

    let { images = [], title = "Project", priority = false, class: className = "" }: Props = $props();

    let api: CarouselAPI | undefined = $state();
    let opener: HTMLButtonElement | undefined = $state();

    const options = $derived({ loop: true, active: images.length > 1 });
    const alt = (index: number) => `${title} screenshot ${index + 1} of ${images.length}`;
</script>

<!-- The card clips overflow and the slides (transformed) paint over an outline, so the focus ring is
     an inset ring on an overlay above them: accent with a white inner line. -->
<button
    bind:this={opener}
    type="button"
    aria-label="Open the {title} gallery"
    onclick={() => lightbox.open(images, title, api?.selectedScrollSnap() ?? 0, opener)}
    class={cn(
        "group relative block h-full w-full cursor-zoom-in text-left focus-visible:outline-none",
        "after:pointer-events-none after:absolute after:inset-0 after:z-[1] after:content-[''] focus-visible:after:shadow-[inset_0_0_0_2px_rgb(var(--accent)),inset_0_0_0_4px_rgb(var(--bp-surface))]",
        className,
    )}
>
    <Carousel.Root bind:api opts={options} aria-label="{title} screenshots" class="h-full [&>div]:h-full">
        <Carousel.Content class="ml-0 h-full">
            {#each images as image, index (image)}
                <Carousel.Item class="h-full pl-0">
                    {#if isImage(image)}
                        <img
                            src={image}
                            alt={alt(index)}
                            loading={priority && index === 0 ? "eager" : "lazy"}
                            fetchpriority={priority && index === 0 ? "high" : "auto"}
                            decoding="async"
                            class="h-full w-full object-cover"
                        />
                    {:else}
                        <video
                            muted
                            loop
                            playsinline
                            preload="metadata"
                            src={image}
                            use:autoplayWhenVisible
                            class="h-full w-full object-cover"
                        >
                            <track kind="captions" />
                        </video>
                    {/if}
                </Carousel.Item>
            {/each}
        </Carousel.Content>
    </Carousel.Root>
    <span
        aria-hidden="true"
        class="pointer-events-none absolute bottom-2 right-2 border border-ink bg-surface px-[6px] py-[3px] font-mono text-[11px] font-medium uppercase leading-[normal] tracking-[.06em] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
    >
        Expand ⤢
    </span>
</button>
