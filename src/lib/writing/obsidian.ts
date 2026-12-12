import { markdownLines } from "./fences";

// Obsidian image embeds, as pasted into notes: ![[Pasted image 2025.png]] or ![[file.png|Caption]].

const EMBED = /!\[\[([^\]|\n]+?)(?:\|([^\]\n]*))?\]\]/g;
/** Obsidian's size alias (![[file.png|300]] or |300x200) is not a caption. */
const SIZE = /^\d+(x\d+)?$/;

/** The URL a post's image file is served at: static/writing/<slug>/<file>. */
export function postAssetUrl(slug: string, file: string): string {
    return `/writing/${slug}/${encodeURIComponent(file.trim())}`;
}

/**
 * Rewrites Obsidian image embeds as standard Markdown images pointing at /writing/<slug>/<file>,
 * with the alias as alt text (which becomes the figure caption). Code fences and inline code are left
 * as they are.
 */
export function convertObsidianEmbeds(markdown: string, slug: string): string {
    return markdownLines(markdown)
        .map(({ text, fence, code }) => {
            if (fence || code) return text;
            // Inline code spans keep their text: only the parts between them are rewritten.
            return text
                .split(/(`+[^`]*`+)/)
                .map((part, i) =>
                    i % 2 === 1
                        ? part
                        : part.replace(EMBED, (_, file: string, alias?: string) => {
                              const caption = alias && !SIZE.test(alias.trim()) ? alias.trim() : "";
                              const alt = caption.replace(/[[\]\\]/g, "\\$&");
                              return `![${alt}](<${postAssetUrl(slug, file)}>)`;
                          }),
                )
                .join("");
        })
        .join("\n");
}
