import { writable, type Readable } from "svelte/store";

export interface SpySection {
    /** Element id of the section. */
    id: string;
    /** The section counts as reached once its top is above this many pixels, given the viewport height. */
    limit: (viewportHeight: number) => number;
}

export interface ScrollSpy {
    /** Id of the active section, or null before any section has been reached. */
    active: Readable<string | null>;
    /** Mark a section active right away (for nav clicks, before the smooth scroll gets there). */
    setActive: (id: string) => void;
    /** Start listening. Call from onMount (the sections must be in the DOM); returns the cleanup. */
    start: () => () => void;
}

/**
 * Scroll-spy: the active section is the last one (in `sections` order) whose top is above its limit.
 * When no section qualifies, the previous one stays active.
 *
 * Measures at most once per animation frame on scroll and resize. (An IntersectionObserver cannot
 * match fractional limits such as innerHeight / 3 exactly, because browsers snap its edges to whole pixels.)
 */
export function createScrollSpy(sections: SpySection[]): ScrollSpy {
    const active = writable<string | null>(null);

    function update() {
        const viewportHeight = window.innerHeight;
        let next: string | null = null;
        for (const section of sections) {
            const top = document.getElementById(section.id)?.getBoundingClientRect().y;
            if (top !== undefined && top < section.limit(viewportHeight)) {
                next = section.id;
            }
        }
        if (next !== null) {
            active.set(next);
        }
    }

    function start() {
        let frame = 0;
        const scheduleUpdate = () => {
            if (frame === 0) {
                frame = requestAnimationFrame(() => {
                    frame = 0;
                    update();
                });
            }
        };

        document.addEventListener("scroll", scheduleUpdate, { passive: true });
        window.addEventListener("resize", scheduleUpdate);
        update();

        return () => {
            document.removeEventListener("scroll", scheduleUpdate);
            window.removeEventListener("resize", scheduleUpdate);
            cancelAnimationFrame(frame);
        };
    }

    return { active: { subscribe: active.subscribe }, setActive: active.set, start };
}
