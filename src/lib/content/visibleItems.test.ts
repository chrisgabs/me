import { describe, expect, it } from "vitest";
import { visibleItems } from "./visibleItems";

describe("visibleItems", () => {
    it("shows items without a hidden flag", () => {
        const items: { name: string; hidden?: boolean }[] = [{ name: "a" }, { name: "b" }];
        expect(visibleItems(items)).toEqual(items);
    });

    it('shows items with "hidden": false', () => {
        expect(visibleItems([{ name: "a", hidden: false }])).toEqual([{ name: "a", hidden: false }]);
    });

    it('drops items with "hidden": true and keeps the order of the rest', () => {
        const items = [{ name: "a" }, { name: "b", hidden: true }, { name: "c", hidden: false }];
        expect(visibleItems(items).map((item) => item.name)).toEqual(["a", "c"]);
    });

    it("returns an empty list when everything is hidden", () => {
        expect(visibleItems([{ hidden: true }])).toEqual([]);
    });
});
