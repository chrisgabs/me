<!--
    Project image and video carousel (embla). Fills its container: give it a size, e.g. the card's 16:10
    area. When expandable, it is a button that opens a larger carousel in a dialog (Escape or Close to
    leave), starting on the slide shown.
-->
<script lang="ts">
    import { Dialog } from "bits-ui";
    import { autoplayWhenVisible } from "$lib/actions/autoplayWhenVisible";
    import { fade } from "svelte/transition";
    import * as Carousel from "$lib/components/ui/carousel/index.js";
    import type { CarouselAPI } from "$lib/components/ui/carousel/context.js";
    import { cn, flyAndScale, prefersReducedMotion } from "$lib/utils";

    interface Props {
        images?: string[];
        /** Names the project in labels and alt text. */
        title?: string;
        galleryIsExpandable?: boolean;
        /** Load the first slide right away at high priority (for a gallery that is the page's largest image). */
        priority?: boolean;
        class?: string;
    }

    let {
        images = [],
        title = "Project",
        galleryIsExpandable = true,
        priority = false,
        class: className = "",
    }: Props = $props();

    let api: CarouselAPI | undefined = $state();
    let dialogApi: CarouselAPI | undefined = $state();
    let dialogOpened = $state(false);
    /** The card button that opened the dialog: focus goes back to it on close. */
    let opener: HTMLButtonElement | undefined = $state();
    /** Slide the dialog opens on: the one the card shows. */
    let startIndex = $state(0);

    const options = $derived({ loop: true, active: images.length > 1 });
    const dialogOptions = $derived({ ...options, startIndex });

    const isImage = (src: string) => /\.(webp|png|jpe?g|gif|avif)$/i.test(src);
    const alt = (index: number) => `${title} screenshot ${index + 1} of ${images.length}`;

    function open() {
        startIndex = api?.selectedScrollSnap() ?? 0;
        dialogOpened = true;
    }

    const squareButton =
        "border border-ink bg-surface px-3 py-2 font-mono text-[12px] font-medium leading-[normal] text-ink transition-[color,border-color] duration-150 ease-[ease] hover:border-accent hover:text-accent";
</script>

{#snippet slides()}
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
    {#if galleryIsExpandable}
        <span
            aria-hidden="true"
            class="pointer-events-none absolute bottom-2 right-2 border border-ink bg-surface px-[6px] py-[3px] font-mono text-[11px] font-medium uppercase leading-[normal] tracking-[.06em] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
        >
            Expand ⤢
        </span>
    {/if}
{/snippet}

{#if galleryIsExpandable}
    <!-- The card clips overflow and the slides (transformed) paint over an outline, so the focus
         ring is an inset ring on an overlay above them: accent with a white inner line. -->
    <button
        bind:this={opener}
        type="button"
        aria-label="Open the {title} gallery"
        onclick={open}
        class={cn(
            "group relative block h-full w-full cursor-zoom-in text-left focus-visible:outline-none",
            "after:pointer-events-none after:absolute after:inset-0 after:z-[1] after:content-[''] focus-visible:after:shadow-[inset_0_0_0_2px_rgb(var(--accent)),inset_0_0_0_4px_rgb(var(--bp-surface))]",
            className,
        )}
    >
        {@render slides()}
    </button>
{:else}
    <div class={cn("group relative block h-full w-full", className)}>
        {@render slides()}
    </div>
{/if}

<Dialog.Root bind:open={dialogOpened} closeFocus={() => opener ?? null}>
    <Dialog.Portal>
        <Dialog.Overlay
            transition={fade}
            transitionConfig={{ duration: prefersReducedMotion() ? 0 : 150 }}
            class="fixed inset-0 z-50 bg-paper/80 backdrop-blur-sm"
        />
        <Dialog.Content
            transition={flyAndScale}
            class="fixed left-1/2 top-1/2 z-50 flex w-[calc(100%-40px)] max-w-6xl -translate-x-1/2 -translate-y-1/2 flex-col gap-3 outline-none"
        >
            <Dialog.Title class="sr-only">{title} gallery</Dialog.Title>
            <div class="flex justify-end">
                <Dialog.Close class={squareButton}>Close ✕</Dialog.Close>
            </div>
            <Carousel.Root
                bind:api={dialogApi}
                opts={dialogOptions}
                aria-label="{title} screenshots, enlarged"
                class="border border-ink bg-tint"
            >
                <Carousel.Content class="ml-0">
                    {#each images as image, index (image)}
                        <Carousel.Item class="pl-0">
                            {#if isImage(image)}
                                <img
                                    src={image}
                                    alt={alt(index)}
                                    decoding="async"
                                    class="max-h-[80vh] w-full object-contain"
                                />
                            {:else}
                                <video
                                    muted
                                    loop
                                    playsinline
                                    controls
                                    preload="metadata"
                                    src={image}
                                    use:autoplayWhenVisible
                                    class="max-h-[80vh] w-full object-contain"
                                >
                                    <track kind="captions" />
                                </video>
                            {/if}
                        </Carousel.Item>
                    {/each}
                </Carousel.Content>
            </Carousel.Root>
            {#if images.length > 1}
                <div class="flex gap-2">
                    <button
                        type="button"
                        class={squareButton}
                        onclick={() => dialogApi?.scrollPrev(prefersReducedMotion())}
                    >
                        ← Prev
                    </button>
                    <button
                        type="button"
                        class={squareButton}
                        onclick={() => dialogApi?.scrollNext(prefersReducedMotion())}
                    >
                        Next →
                    </button>
                </div>
            {/if}
        </Dialog.Content>
    </Dialog.Portal>
</Dialog.Root>
