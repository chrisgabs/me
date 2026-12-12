import { describe, expect, it } from "vitest";
import { counterLabel, keyAction, swipeAction, wrapIndex } from "./lightboxNav";

describe("wrapIndex", () => {
    it("keeps indexes inside the list", () => {
        expect(wrapIndex(0, 4)).toBe(0);
        expect(wrapIndex(3, 4)).toBe(3);
    });

    it("wraps past the last image to the first, and before the first to the last", () => {
        expect(wrapIndex(4, 4)).toBe(0);
        expect(wrapIndex(-1, 4)).toBe(3);
        expect(wrapIndex(9, 4)).toBe(1);
        expect(wrapIndex(-6, 4)).toBe(2);
    });

    it("stays at 0 for a single image or an empty list", () => {
        expect(wrapIndex(1, 1)).toBe(0);
        expect(wrapIndex(-1, 1)).toBe(0);
        expect(wrapIndex(3, 0)).toBe(0);
    });
});

describe("keyAction", () => {
    it("maps the arrow keys and Escape", () => {
        expect(keyAction("ArrowRight")).toBe("next");
        expect(keyAction("ArrowLeft")).toBe("prev");
        expect(keyAction("Escape")).toBe("close");
    });

    it("leaves other keys (Tab, Enter, Space, vertical arrows) alone", () => {
        for (const key of ["Tab", "Enter", " ", "ArrowUp", "ArrowDown", "a"]) expect(keyAction(key)).toBeNull();
    });
});

describe("swipeAction", () => {
    it("moving left shows the next image, moving right the previous one", () => {
        expect(swipeAction(-80, 5)).toBe("next");
        expect(swipeAction(80, -5)).toBe("prev");
    });

    it("ignores short and mostly vertical gestures", () => {
        expect(swipeAction(-30, 0)).toBeNull();
        expect(swipeAction(-60, 90)).toBeNull();
        expect(swipeAction(0, 0)).toBeNull();
    });
});

describe("counterLabel", () => {
    it("pads both numbers to two digits", () => {
        expect(counterLabel(1, 4)).toBe("02 / 04");
        expect(counterLabel(11, 12)).toBe("12 / 12");
    });
});
