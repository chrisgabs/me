/** Full iris offset once the pointer is this far from the eye (px); proportionally less when closer. */
const FULL_OFFSET_DISTANCE = 120;

/**
 * Moves every `[data-iris]` element inside `node` toward the pointer, by up to half the iris's own
 * width (as in the design). One document pointermove listener, applied at most once per frame.
 * Does nothing while the user prefers reduced motion.
 */
export function eyeTracking(node: HTMLElement) {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;

    function irises() {
        return node.querySelectorAll<HTMLElement>("[data-iris]");
    }

    function apply() {
        frame = 0;
        if (!pointer || reducedMotion.matches) return;
        for (const iris of irises()) {
            // Measure from the eye cell's centre (the iris sits centred in it), not from the moved iris.
            const cell = (iris.parentElement ?? iris).getBoundingClientRect();
            const dx = pointer.x - (cell.left + cell.width / 2);
            const dy = pointer.y - (cell.top + cell.height / 2);
            const distance = Math.hypot(dx, dy) || 1;
            const offset = Math.min(1, distance / FULL_OFFSET_DISTANCE) * iris.offsetWidth * 0.5;
            iris.style.transform = `translate(${((dx / distance) * offset).toFixed(1)}px, ${((dy / distance) * offset).toFixed(1)}px)`;
        }
    }

    function onPointerMove(event: PointerEvent) {
        pointer = { x: event.clientX, y: event.clientY };
        if (frame === 0) frame = requestAnimationFrame(apply);
    }

    function onMotionPreferenceChange() {
        if (reducedMotion.matches) for (const iris of irises()) iris.style.transform = "";
    }

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    reducedMotion.addEventListener("change", onMotionPreferenceChange);

    return {
        destroy() {
            document.removeEventListener("pointermove", onPointerMove);
            reducedMotion.removeEventListener("change", onMotionPreferenceChange);
            cancelAnimationFrame(frame);
        },
    };
}
