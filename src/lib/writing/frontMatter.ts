import type { PostFrontMatter } from "./types";

/** Thrown for a post whose front matter cannot be used; the message names the file and the field. */
export class FrontMatterError extends Error {
    constructor(file: string, problem: string) {
        super(`${file}: ${problem}`);
        this.name = "FrontMatterError";
    }
}

const DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** A real calendar date in YYYY-MM-DD, or null. */
function normalizeDate(value: unknown): string | null {
    // YAML reads an unquoted 2025-11-16 as a Date (at UTC midnight).
    if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.toISOString().slice(0, 10);
    if (typeof value !== "string") return null;
    const match = DATE.exec(value.trim());
    if (!match) return null;
    const [, y, m, d] = match.map(Number);
    const date = new Date(Date.UTC(y, m - 1, d));
    return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d ? value.trim() : null;
}

function requiredText(data: Record<string, unknown>, key: string, file: string): string {
    const value = data[key];
    if (typeof value !== "string" || value.trim() === "") throw new FrontMatterError(file, `"${key}" is required`);
    return value.trim();
}

/**
 * Checks a post's front matter: title, description and date (YYYY-MM-DD) are required; tags is an
 * optional list of strings; hidden is an optional boolean. Other keys are ignored.
 */
export function validateFrontMatter(data: unknown, file: string): PostFrontMatter {
    if (typeof data !== "object" || data === null || Array.isArray(data))
        throw new FrontMatterError(file, "front matter is missing");
    const fields = data as Record<string, unknown>;

    const title = requiredText(fields, "title", file);
    const description = requiredText(fields, "description", file);

    if (fields.date === undefined) throw new FrontMatterError(file, `"date" is required`);
    const date = normalizeDate(fields.date);
    if (!date) throw new FrontMatterError(file, `"date" must be a real date as YYYY-MM-DD`);

    let tags: string[] = [];
    if (fields.tags !== undefined && fields.tags !== null) {
        if (!Array.isArray(fields.tags) || !fields.tags.every((tag) => typeof tag === "string" && tag.trim() !== ""))
            throw new FrontMatterError(file, `"tags" must be a list of words`);
        tags = fields.tags.map((tag: string) => tag.trim());
    }

    if (fields.hidden !== undefined && typeof fields.hidden !== "boolean")
        throw new FrontMatterError(file, `"hidden" must be true or false`);

    return { title, description, date, tags, hidden: fields.hidden === true };
}
