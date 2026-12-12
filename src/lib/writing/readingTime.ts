import { markdownLines } from "./fences";

/** Reading speed for prose, in words per minute. */
export const WORDS_PER_MINUTE = 200;

/** A word has at least one letter or digit (skips list markers, table pipes, rules). */
const WORD = /[\p{L}\p{N}]/u;

function countWords(text: string): number {
    return text.split(/\s+/).filter((token) => WORD.test(token)).length;
}

/**
 * Minutes to read a post's Markdown body: prose words at 200 per minute, words inside fenced code
 * blocks at half weight, rounded up, at least 1.
 */
export function readingMinutes(markdown: string): number {
    let prose = 0;
    let code = 0;
    for (const line of markdownLines(markdown)) {
        if (line.fence) continue;
        if (line.code) code += countWords(line.text);
        else prose += countWords(line.text);
    }
    return Math.max(1, Math.ceil((prose + code / 2) / WORDS_PER_MINUTE));
}
