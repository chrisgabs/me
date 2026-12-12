import { describe, expect, it } from "vitest";
import { EYE_CELLS, fnv1a, generateAvatar, initialSeed, mulberry32 } from "./generate";

const draw = (grid: boolean[][]) => grid.map((row) => row.map((cell) => (cell ? "#" : ".")).join(""));

describe("avatar generator", () => {
    it("hashes with FNV-1a", () => {
        expect(fnv1a("")).toBe(0x811c9dc5);
        expect(fnv1a("a")).toBe(0xe40c292c);
        expect(initialSeed("Christian Bayquen")).toBe(1869274069);
    });

    it("adds the salt to the name seed", () => {
        expect(initialSeed("Christian Bayquen", 5)).toBe(1869274074);
        expect(initialSeed("x", 1)).toBe((fnv1a("x") + 1) >>> 0);
    });

    it("is deterministic", () => {
        const a = mulberry32(42);
        const b = mulberry32(42);
        expect([a(), a(), a()]).toEqual([b(), b(), b()]);
        expect(generateAvatar(123456)).toEqual(generateAvatar(123456));
    });

    it("draws the same first avatar for the name every time", () => {
        expect(draw(generateAvatar(initialSeed("Christian Bayquen")))).toEqual([
            "..###..",
            ".#####.",
            ".#.#.#.",
            ".#####.",
            "..###..",
            ".#####.",
            "#######",
        ]);
    });

    it("gives a different first avatar for a different salt", () => {
        const seeds = [1, 2, 3, 4, 5].map((salt) => draw(generateAvatar(initialSeed("Christian Bayquen", salt))));
        expect(new Set(seeds.map((grid) => grid.join("/"))).size).toBeGreaterThan(1);
    });

    it("always has eye gaps, a neck, shoulders and mirror symmetry", () => {
        const random = mulberry32(7);
        for (let i = 0; i < 1000; i++) {
            const grid = generateAvatar(Math.floor(random() * 4294967296));
            expect(grid).toHaveLength(7);
            for (const row of grid) expect(row).toEqual([...row].reverse());
            for (const [row, col] of EYE_CELLS) expect(grid[row][col]).toBe(false);
            // Fixed cells of the template (columns 0-3, mirrored).
            expect(grid[0][3]).toBe(true); // top of the head
            expect(grid[1].slice(2, 5)).toEqual([true, true, true]);
            expect(grid[2]).toEqual([false, true, false, true, false, true, false]); // eyes row
            expect([grid[3][1], grid[3][2]]).toEqual([true, true]); // cheeks (the centre cell is random)
            expect(grid[4][0]).toBe(false); // the neck is narrow
            expect(grid[4][3]).toBe(true);
            expect(grid[5].slice(1, 6)).toEqual([true, true, true, true, true]); // shoulders
            expect(grid[6].slice(0, 3)).toEqual([true, true, true]);
        }
    });
});
