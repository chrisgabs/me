// Code highlighting for posts (build time only): shiki with a theme made from the site palette
// (REDESIGN_PLAN 2.6): keywords accent, strings and numbers #92400E, comments #55607A, function names
// at weight 500, everything else ink.
import { createHighlighter, type BundledLanguage, type Highlighter, type ThemeRegistration } from "shiki";
import { bundledLanguages } from "shiki";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import type { Element } from "hast";

const INK = "#0F172A";
const ACCENT = "#0F766E";
const STRING = "#92400E";
const COMMENT = "#55607A";

export const blueprintTheme: ThemeRegistration = {
    name: "blueprint",
    type: "light",
    colors: { "editor.foreground": INK, "editor.background": "#FFFFFF" },
    tokenColors: [
        { settings: { foreground: INK } },
        {
            scope: [
                "keyword",
                "storage",
                "storage.type",
                "storage.modifier",
                "support.type.builtin",
                "support.type.primitive",
                "constant.language",
                "support.type.property-name",
                "entity.name.tag",
            ],
            settings: { foreground: ACCENT },
        },
        // Operators and punctuation stay ink (the design colors keywords, not `*` or `:=`).
        { scope: ["keyword.operator", "punctuation"], settings: { foreground: INK } },
        {
            scope: ["string", "constant.numeric", "constant.character", "string.quoted"],
            settings: { foreground: STRING },
        },
        // JSON keys are strings in the grammar; the design shows them as keys (accent).
        {
            scope: ["support.type.property-name.json", "support.type.property-name.json string"],
            settings: { foreground: ACCENT },
        },
        { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: COMMENT } },
        // Quotes take their string's color, as in the design ("id" in accent, "supply" in brown).
        { scope: ["punctuation.definition.string"], settings: { foreground: STRING } },
        {
            scope: ["punctuation.support.type.property-name"],
            settings: { foreground: ACCENT },
        },
        // "bold" is the only weight a theme can set; it becomes 500 below.
        { scope: ["entity.name.function", "support.function"], settings: { fontStyle: "bold" } },
    ],
};

/** Language names and aliases shiki knows; anything else renders as plain text. */
const KNOWN = new Set(Object.keys(bundledLanguages));

/** The language a fence asks for, lowercased; "text" when it names none or one shiki lacks. */
export function fenceLanguage(name: string | undefined): string {
    const lang = (name ?? "").trim().toLowerCase();
    return lang && KNOWN.has(lang) ? lang : "text";
}

let highlighter: Promise<Highlighter> | undefined;

function getHighlighter(): Promise<Highlighter> {
    // The JavaScript regex engine avoids loading WebAssembly during the build.
    highlighter ??= createHighlighter({ themes: [blueprintTheme], langs: [], engine: createJavaScriptRegexEngine() });
    return highlighter;
}

/** Highlights code as a hast <pre> (no inline background: the code block styles it). */
export async function highlightToHast(code: string, lang: string): Promise<Element> {
    const shiki = await getHighlighter();
    if (lang !== "text" && !shiki.getLoadedLanguages().includes(lang))
        await shiki.loadLanguage(lang as BundledLanguage);
    const root = shiki.codeToHast(code, {
        lang,
        theme: "blueprint",
        transformers: [
            {
                pre(node) {
                    delete node.properties.style;
                    // Keep shiki's tabindex="0" so the scrollable block is reachable by keyboard.
                    node.properties.class = "shiki";
                },
                span(node) {
                    const style = node.properties.style;
                    if (typeof style === "string")
                        node.properties.style = style.replace("font-weight:bold", "font-weight:500");
                },
            },
        ],
    });
    const pre = root.children.find((child): child is Element => child.type === "element");
    if (!pre) throw new Error("shiki returned no <pre>");
    return pre;
}
