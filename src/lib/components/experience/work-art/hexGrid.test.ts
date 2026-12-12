import { describe, expect, it } from "vitest";
import { hexGrid } from "./hexGrid";

// The design's Angkas SVG, for comparison.
import design from "../../../../../docs/design/blueprint.dc.html?raw";
const designPolygons = [...design.matchAll(/<polygon points="([^"]+)"/g)].map((m) => m[1]);
const numbers = (points: string) => points.split(/[ ,]/).map(Number);

describe("hexGrid", () => {
    const cells = hexGrid({ radius: 26, rows: 14, cols: 13, originY: -39 });

    it("draws the design's grid: 14 rows of 13 hexagons", () => {
        expect(designPolygons).toHaveLength(182);
        expect(cells).toHaveLength(182);
    });

    it("matches every polygon of the design to 0.1px", () => {
        cells.forEach((cell, i) => {
            const ours = numbers(cell.points);
            const theirs = numbers(designPolygons[i]);
            ours.forEach((value, j) => expect(Math.abs(value - theirs[j])).toBeLessThanOrEqual(0.051));
        });
    });

    it("numbers cells by row and column", () => {
        expect(cells[0]).toMatchObject({ row: 0, col: 0 });
        expect(cells[13]).toMatchObject({ row: 1, col: 0 });
        expect(cells[181]).toMatchObject({ row: 13, col: 12 });
    });
});
