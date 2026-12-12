import { prefersReducedMotion } from "$lib/utils";

/**
 * Plays a muted, looping video only while it is near the viewport, so off-screen videos neither
 * download in full nor run. Never autoplays under reduced motion (use `controls` where the video
 * should still be playable then).
 */
export function autoplayWhenVisible(video: HTMLVideoElement) {
    if (prefersReducedMotion()) return;
    const observer = new IntersectionObserver(
        ([entry]) => {
            if (entry.isIntersecting) video.play().catch(() => {});
            else video.pause();
        },
        { rootMargin: "200px" },
    );
    observer.observe(video);
    return { destroy: () => observer.disconnect() };
}
