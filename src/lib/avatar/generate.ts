// Pixel avatar generator (Blueprint design): a 7x7 head-and-shoulders figure, mirrored from 4 columns.

export const AVATAR_SIZE = 7;

/** Eye gaps: row 2, columns 2 and 4 (0-based). Always empty; the irises sit in them. */
export const EYE_CELLS: readonly (readonly [row: number, col: number])[] = [
    [2, 2],
    [2, 4],
];

/** 32-bit FNV-1a hash of a string (per UTF-16 code unit). */
export function fnv1a(text: string): number {
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i++) {
        hash ^= text.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193) >>> 0;
    }
    return hash;
}

/** mulberry32 PRNG: returns a function giving floats in [0, 1). */
export function mulberry32(seed: number): () => number {
    let t = seed >>> 0;
    return () => {
        t = (t + 0x6d2b79f5) >>> 0;
        let x = Math.imul(t ^ (t >>> 15), 1 | t);
        x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
        return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
}

/** The seed of the first avatar: the name's hash plus an optional salt for a different start. */
export function initialSeed(name: string, salt = 0): number {
    return (fnv1a(name) + salt) >>> 0;
}

/**
 * The avatar for a seed, as rows of filled (true) / empty (false) cells.
 * Columns 0-3 come from the template below and are mirrored onto 4-6. `p(x)` is filled with
 * probability x; the random draws are taken row by row, left to right (the design's order),
 * so the same seed always gives the same figure.
 */
export function generateAvatar(seed: number): boolean[][] {
    const random = mulberry32(seed);
    const p = (chance: number) => random() < chance;
    // Fixed: eye gaps (row 2), a narrow neck (row 4), wide shoulders (rows 5-6).
    // Random: hair (rows 0-1), cheeks and chin (rows 3-4), shoulder edges (rows 5-6).
    const half = [
        [0, 0, p(0.55), 1],
        [0, p(0.6), 1, 1],
        [0, 1, 0, 1],
        [0, 1, 1, p(0.5)],
        [0, p(0.3), p(0.7), 1],
        [p(0.3), 1, 1, 1],
        [1, 1, 1, p(0.85)],
    ];
    return half.map((row) => {
        const cells = row.map(Boolean);
        return [cells[0], cells[1], cells[2], cells[3], cells[2], cells[1], cells[0]];
    });
}
