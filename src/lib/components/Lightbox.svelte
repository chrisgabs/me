<!--
    Image lightbox (REDESIGN_PLAN 2.3; docs/design/lightbox(-mobile).dc.html). One instance, rendered by
    the root layout from the shared `lightbox` state. Arrow keys, the ← → buttons, thumbnails and (below
    900px) swipes change the image, wrapping at both ends; Esc, ✕ or a click on the dark area closes it.
    Focus moves to ✕ on open and stays inside; page scroll is locked while open.
-->
<script lang="ts">
    import { onMount } from "svelte";
    import { MediaQuery } from "svelte/reactivity";
    import CornerMarks from "$lib/components/blueprint/CornerMarks.svelte";
    import {
        counterLabel,
        keyAction,
        swipeAction,
        wrapIndex,
        type LightboxAction,
    } from "$lib/components/lightbox/lightboxNav";
    import { isImage } from "$lib/media";
    import { cn, prefersReducedMotion } from "$lib/utils";

    type Props = {
        images: string[];
        title: string;
        index?: number;
        onclose: () => void;
    };

    let { images, title, index = $bindable(0), onclose }: Props = $props();

    /** Desktop stage (arrows beside a 16:10 image) from 900px; the mobile stage below. */
    const wide = new MediaQuery("min-width: 900px");
    const count = $derived(images.length);
    const current = $derived(images[index]);
    const alt = (i: number) => `${title} screenshot ${i + 1} of ${count}`;

    let panel: HTMLDivElement | undefined = $state();
    let closeButton: HTMLButtonElement | undefined = $state();

    function act(action: LightboxAction | null) {
        if (action === "close") onclose();
        else if (action === "next") index = wrapIndex(index + 1, count);
        else if (action === "prev") index = wrapIndex(index - 1, count);
    }

    /** Keep Tab and Shift+Tab inside the panel. */
    function trapTab(event: KeyboardEvent) {
        if (!panel) return;
        const focusable = [
            ...panel.querySelectorAll<HTMLElement>('button, a[href], video[controls], [tabindex]:not([tabindex="-1"])'),
        ].filter((element) => element.getClientRects().length > 0);
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        const active = document.activeElement;
        const inside = active instanceof Node && panel.contains(active);
        if (event.shiftKey && (active === first || !inside)) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && (active === last || !inside)) {
            event.preventDefault();
            first.focus();
        }
    }

    function onkeydown(event: KeyboardEvent) {
        if (event.key === "Tab") return trapTab(event);
        const action = keyAction(event.key);
        if (action === null) return;
        event.preventDefault();
        act(action);
    }

    // Swipe on the image (below 900px).
    let swipeStart: { x: number; y: number } | null = null;

    onMount(() => {
        // Lock page scroll; keep the layout from shifting where scrollbars take up space.
        const root = document.documentElement;
        const saved = { overflow: root.style.overflow, paddingRight: document.body.style.paddingRight };
        const scrollbar = window.innerWidth - root.clientWidth;
        root.style.overflow = "hidden";
        if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
        closeButton?.focus();
        return () => {
            root.style.overflow = saved.overflow;
            document.body.style.paddingRight = saved.paddingRight;
        };
    });

    // Preload the neighbouring images so ← and → show them at once.
    $effect(() => {
        if (count < 2) return;
        for (const step of [-1, 1]) {
            const src = images[wrapIndex(index + step, count)];
            if (isImage(src)) new Image().src = src;
        }
    });

    // Keep the current thumbnail in view when the strip scrolls sideways (mobile, or many images).
    $effect(() => {
        const current = panel?.querySelector<HTMLElement>(`[aria-label="Show image ${index + 1}"]`);
        const strip = current?.parentElement;
        if (!current || !strip || strip.scrollWidth <= strip.clientWidth) return;
        const left = current.offsetLeft - strip.offsetLeft;
        if (left < strip.scrollLeft || left + current.offsetWidth > strip.scrollLeft + strip.clientWidth)
            strip.scrollTo({ left: left - 12, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    });

    const squareButton =
        "flex-none border border-ink bg-surface font-mono font-medium leading-[normal] text-ink transition-[color,border-color] duration-150 ease-[ease] hover:border-accent hover:text-accent";
</script>

<svelte:window {onkeydown} />

{#snippet arrow(action: "prev" | "next")}
    <button
        type="button"
        aria-label={action === "prev" ? "Previous image" : "Next image"}
        onclick={() => act(action)}
        class={cn(squareButton, "h-10 w-10 text-[16px]")}
    >
        {action === "prev" ? "←" : "→"}
    </button>
{/snippet}

{#snippet media(className: string)}
    {#if isImage(current)}
        <img src={current} alt={alt(index)} class={className} />
    {:else}
        <video
            src={current}
            muted
            loop
            playsinline
            controls
            autoplay={!prefersReducedMotion()}
            aria-label={alt(index)}
            class={className}
        >
            <track kind="captions" />
        </video>
    {/if}
{/snippet}

{#snippet thumbnails(className: string, size: string)}
    <div class={cn("flex gap-2", className)}>
        {#each images as src, i (src)}
            {@const on = i === index}
            <button
                type="button"
                aria-label="Show image {i + 1}"
                aria-current={on ? "true" : undefined}
                onclick={() => (index = i)}
                class={cn(
                    "lightbox-thumb aspect-[16/10] flex-none overflow-hidden border bg-tint p-0",
                    size,
                    on
                        ? "border-accent opacity-100 outline outline-1 outline-offset-1 outline-accent"
                        : "border-line opacity-60 hover:border-accent",
                )}
            >
                {#if isImage(src)}
                    <img {src} alt="" loading="lazy" decoding="async" class="h-full w-full object-cover" />
                {:else}
                    <video {src} muted playsinline preload="metadata" tabindex="-1" class="h-full w-full object-cover"
                    ></video>
                {/if}
            </button>
        {/each}
    </div>
{/snippet}

<!-- Esc is the keyboard equivalent of clicking the dark area. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div
    class="lightbox-overlay fixed inset-0 z-50 flex items-center justify-center bg-[rgba(15,23,42,.72)] font-sans leading-[normal] text-ink"
    onclick={(event) => {
        if (event.target === event.currentTarget) onclose();
    }}
>
    <div
        bind:this={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Image viewer"
        class="lightbox-panel relative flex max-h-[calc(100%-24px)] w-[calc(100%-24px)] flex-col border border-ink bg-paper min-[900px]:max-h-[calc(100%-64px)] min-[900px]:w-[min(920px,calc(100%-80px))]"
    >
        <CornerMarks />
        <!-- Scrolls inside the panel on very short windows; the corner marks stay outside it. -->
        <div class="min-h-0 overflow-y-auto">
            <div class="flex items-center justify-between gap-3 border-b border-ink bg-surface px-3 py-[10px]">
                <p
                    aria-live="polite"
                    class="min-w-0 truncate font-mono text-[11px] font-medium uppercase tracking-[.06em]"
                >
                    <span class="text-accent">{counterLabel(index, count)}</span> · {title}
                </p>
                <button
                    bind:this={closeButton}
                    type="button"
                    aria-label="Close"
                    onclick={onclose}
                    class={cn(squareButton, "h-7 w-7 text-[13px]")}
                >
                    ✕
                </button>
            </div>

            {#if wide.current}
                <div class="relative flex items-center gap-4 px-5 pt-5">
                    {@render arrow("prev")}
                    <!-- box-content: as in the design, the 1px border sits outside the 16:10 area. -->
                    <div class="box-content flex aspect-[16/10] flex-1 border border-line bg-tint">
                        {@render media("h-full w-full object-contain")}
                    </div>
                    {@render arrow("next")}
                </div>
                {@render thumbnails("overflow-x-auto px-5 pb-2 pt-[14px]", "basis-24")}
                <div class="flex justify-between gap-3 px-5 pb-[14px] font-mono text-[11px] text-subtle">
                    <span>← → to navigate</span><span>Esc to close</span>
                </div>
            {:else}
                <div class="relative px-3 pt-3">
                    <div
                        class="box-content flex aspect-[4/3] w-full touch-pan-y border border-line bg-tint"
                        onpointerdown={(event) => (swipeStart = { x: event.clientX, y: event.clientY })}
                        onpointerup={(event) => {
                            if (swipeStart)
                                act(swipeAction(event.clientX - swipeStart.x, event.clientY - swipeStart.y));
                            swipeStart = null;
                        }}
                        onpointercancel={() => (swipeStart = null)}
                        role="presentation"
                    >
                        {@render media("h-full w-full object-contain")}
                    </div>
                </div>
                <div class="flex items-center justify-between gap-3 p-3">
                    {@render arrow("prev")}
                    <span class="text-center font-mono text-[11px] text-subtle">swipe or use the arrows</span>
                    {@render arrow("next")}
                </div>
                {@render thumbnails("overflow-x-auto px-3 pb-[14px]", "basis-16")}
            {/if}
        </div>
    </div>
</div>

<style>
    .lightbox-overlay {
        animation: lightbox-overlay-in 0.18s ease-out;
    }

    .lightbox-panel {
        animation: lightbox-panel-in 0.22s ease-out;
    }

    .lightbox-overlay :global(.lightbox-thumb) {
        transition:
            border-color 0.15s,
            opacity 0.15s;
    }

    @keyframes lightbox-overlay-in {
        from {
            opacity: 0;
        }
    }

    @keyframes lightbox-panel-in {
        from {
            opacity: 0;
            transform: translateY(8px) scale(0.985);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        .lightbox-overlay,
        .lightbox-panel {
            animation: none;
        }
    }
</style>
