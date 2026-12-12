const FENCE = /^\s*(`{3,}|~{3,})/;

export interface MarkdownLine {
    text: string;
    /** The line opens or closes a fenced code block. */
    fence: boolean;
    /** The line is inside a fenced code block (between its fences). */
    code: boolean;
}

/**
 * Splits Markdown into lines and marks fenced code (``` or ~~~, also indented inside list items).
 * A fence closes on a line with the same character at least as long as the opening one.
 */
export function markdownLines(markdown: string): MarkdownLine[] {
    let open: string | null = null;
    return markdown.split("\n").map((text) => {
        const marker = FENCE.exec(text)?.[1];
        if (marker && open === null) {
            open = marker;
            return { text, fence: true, code: false };
        }
        if (marker && open !== null && marker[0] === open[0] && marker.length >= open.length) {
            open = null;
            return { text, fence: true, code: false };
        }
        return { text, fence: false, code: open !== null };
    });
}
