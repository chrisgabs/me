/**
 * Every content item (work, academic, research, freelance, featured and archive projects) may carry
 * `"hidden": true` in its JSON. Hidden items stay in the file, so showing one again is a one-word edit.
 */
export interface Hideable {
    hidden?: boolean;
}

/** The items to render: everything except those marked `"hidden": true`, in file order. */
export function visibleItems<T extends Hideable>(items: readonly T[]): T[] {
    return items.filter((item) => item.hidden !== true);
}
