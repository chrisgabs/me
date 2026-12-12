/** Anything with filter tags, e.g. an archive project. */
export interface Filterable {
    filterTags: readonly string[];
}

/**
 * With no filters on, everything matches; otherwise an item matches when any of its filter tags is on.
 */
export function matchesFilters(item: Filterable, active: ReadonlySet<string>): boolean {
    return active.size === 0 || item.filterTags.some((tag) => active.has(tag));
}
