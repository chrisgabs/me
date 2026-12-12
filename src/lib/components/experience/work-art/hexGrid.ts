// Pointy-top hexagon grid for the Angkas line art (an H3-style map), generated instead of
// shipping ~180 hand-written polygons.

export interface HexCell {
    row: number;
    col: number;
    /** SVG polygon points, starting at the lower right corner and going clockwise in screen terms. */
    points: string;
}

export interface HexGridOptions {
    /** Corner radius (centre to corner). */
    radius: number;
    rows: number;
    cols: number;
    /** Centre y of the first row. */
    originY: number;
}

const fmt = (n: number) => n.toFixed(1);

/**
 * Even rows start half a hex left of x = 0, odd rows a whole hex left, so the grid overhangs the
 * left edge of the viewBox evenly; rows are 1.5 radii apart.
 */
export function hexGrid({ radius, rows, cols, originY }: HexGridOptions): HexCell[] {
    const width = Math.sqrt(3) * radius;
    const cells: HexCell[] = [];
    for (let row = 0; row < rows; row++) {
        const cy = originY + row * radius * 1.5;
        for (let col = 0; col < cols; col++) {
            const cx = (row % 2 === 0 ? -width / 2 : -width) + col * width;
            const corners = [
                [cx + width / 2, cy + radius / 2],
                [cx, cy + radius],
                [cx - width / 2, cy + radius / 2],
                [cx - width / 2, cy - radius / 2],
                [cx, cy - radius],
                [cx + width / 2, cy - radius / 2],
            ];
            cells.push({ row, col, points: corners.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(" ") });
        }
    }
    return cells;
}
