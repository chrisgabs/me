/** The pointer still lights a layer when it is up to this far outside it (px). */
const REACH = 40;

const layers = new Set<HTMLElement>();
let pointer: { x: number; y: number } | null = null;
let frame = 0;

function update() {
    frame = 0;
    if (!pointer) return;
    for (const layer of layers) {
        const r = layer.getBoundingClientRect();
        const near =
            pointer.x >= r.left - REACH &&
            pointer.x <= r.right + REACH &&
            pointer.y >= r.top - REACH &&
            pointer.y <= r.bottom + REACH;
        layer.style.setProperty("--mx", near ? `${pointer.x - r.left}px` : "-999px");
        layer.style.setProperty("--my", near ? `${pointer.y - r.top}px` : "-999px");
    }
}

function onPointerMove(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    pointer = { x: event.clientX, y: event.clientY };
    if (frame === 0) frame = requestAnimationFrame(update);
}

/**
 * Sets `--mx` / `--my` on the node to the pointer position in its own coordinates, for a CSS mask
 * spotlight, or `-999px` when the pointer is not near it. All layers share one document listener.
 * Only for a fine pointer that can hover and without reduced motion; otherwise the variables keep
 * their CSS default (-999px), so the decorative layer stays hidden.
 */
export function spotlight(node: HTMLElement) {
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || reducedMotion) return;

    layers.add(node);
    if (layers.size === 1) document.addEventListener("pointermove", onPointerMove, { passive: true });

    return {
        destroy() {
            layers.delete(node);
            if (layers.size === 0) {
                document.removeEventListener("pointermove", onPointerMove);
                cancelAnimationFrame(frame);
                frame = 0;
            }
        },
    };
}
