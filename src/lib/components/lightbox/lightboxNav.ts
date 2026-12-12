// Pure navigation rules for the image lightbox (REDESIGN_PLAN 2.3), kept apart from the component so
// they can be unit tested.

export type LightboxAction = "next" | "prev" | "close";

/** Index into a list of `count` items, wrapping at both ends (-1 is the last item). */
export function wrapIndex(index: number, count: number): number {
    if (count <= 0) return 0;
    return ((index % count) + count) % count;
}

/** What a key press does while the lightbox is open (null: let the browser handle it). */
export function keyAction(key: string): LightboxAction | null {
    switch (key) {
        case "ArrowRight":
            return "next";
        case "ArrowLeft":
            return "prev";
        case "Escape":
            return "close";
        default:
            return null;
    }
}

/** Minimum horizontal travel (px) for a swipe. */
export const SWIPE_DISTANCE = 40;

/**
 * A horizontal swipe from (0, 0) to (dx, dy): "next" when moving left, "prev" when moving right,
 * null for short or mostly vertical gestures (those scroll or tap instead).
 */
export function swipeAction(dx: number, dy: number): LightboxAction | null {
    if (Math.abs(dx) < SWIPE_DISTANCE || Math.abs(dx) <= Math.abs(dy)) return null;
    return dx < 0 ? "next" : "prev";
}

/** "02 / 04": the 1-based position and the total, two digits each. */
export function counterLabel(index: number, count: number): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${pad(index + 1)} / ${pad(count)}`;
}
