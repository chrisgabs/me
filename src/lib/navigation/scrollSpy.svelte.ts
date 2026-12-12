/** How long a nav click keeps its section highlighted while the smooth scroll runs. */
const CLICK_LOCK_MS = 900;

/**
 * Scroll-spy for the section navs (rule from the Blueprint design):
 * - the active section is the last one whose top has passed one third of the viewport height;
 * - before any has, it is the first section;
 * - at the very bottom of the page it is always the last section;
 * - after a nav click the clicked section stays active for 900ms so the highlight does not flicker
 *   while the smooth scroll passes other sections, then the position is checked again.
 *
 * Measures at most once per animation frame on scroll and resize. (An IntersectionObserver cannot
 * match a fractional line such as innerHeight / 3 exactly: browsers snap its edges to whole pixels.)
 */
export class ScrollSpy<Id extends string> {
    active: Id = $state() as Id;

    #ids: readonly Id[];
    #lockUntil = 0;
    #recheck: ReturnType<typeof setTimeout> | undefined;

    constructor(ids: readonly Id[]) {
        this.#ids = ids;
        this.active = ids[0];
    }

    update = () => {
        if (performance.now() < this.#lockUntil) return;
        const threshold = window.innerHeight / 3;
        let current = this.#ids[0];
        for (const id of this.#ids) {
            const top = document.getElementById(id)?.getBoundingClientRect().top;
            if (top !== undefined && top <= threshold) current = id;
        }
        const doc = document.scrollingElement ?? document.documentElement;
        const scrollable = doc.scrollHeight > window.innerHeight + 8;
        if (scrollable && doc.scrollTop + window.innerHeight >= doc.scrollHeight - 4) {
            current = this.#ids[this.#ids.length - 1];
        }
        this.active = current;
    };

    /** A nav item was clicked: highlight it now and hold it while the scroll runs. */
    select(id: Id) {
        this.#lockUntil = performance.now() + CLICK_LOCK_MS;
        this.active = id;
        clearTimeout(this.#recheck);
        this.#recheck = setTimeout(this.update, CLICK_LOCK_MS + 50);
    }

    /** Start listening; call once the sections are in the DOM. Returns the cleanup. */
    start(): () => void {
        let frame = 0;
        const schedule = () => {
            if (frame === 0) {
                frame = requestAnimationFrame(() => {
                    frame = 0;
                    this.update();
                });
            }
        };
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        this.update();
        return () => {
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            cancelAnimationFrame(frame);
            clearTimeout(this.#recheck);
        };
    }
}
