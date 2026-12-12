// Markdown to HTML for posts, at build time only (REDESIGN_PLAN 2.6 and 2.7): gray-matter is applied by
// the loader; this is the unified pipeline plus the site's own rehype steps.
import { toString } from "hast-util-to-string";
import type { Element, ElementContent, Root, RootContent } from "hast";
import rehypeSlug from "rehype-slug";
import rehypeStringify from "rehype-stringify";
import remarkGfm from "remark-gfm";
import remarkParse from "remark-parse";
import remarkRehype from "remark-rehype";
import { unified } from "unified";
import { visit } from "unist-util-visit";
import { fenceLanguage, highlightToHast } from "./highlight";
import { convertObsidianEmbeds } from "./obsidian";
import type { TocItem } from "./types";

export interface RenderOptions {
    slug: string;
    /** Whether a site path such as /writing/<slug>/a.png exists; missing images become a gray slot. */
    assetExists: (path: string) => boolean;
}

export interface RenderResult {
    html: string;
    toc: TocItem[];
}

/** The h3 headings join the "On this page" list only past this many h2 headings. */
const TOC_H3_AFTER = 8;

const el = (tagName: string, properties: Element["properties"], children: ElementContent[] = []): Element => ({
    type: "element",
    tagName,
    properties,
    children,
});
const text = (value: string): ElementContent => ({ type: "text", value });
const isElement = (node: RootContent | ElementContent | undefined, tag?: string): node is Element =>
    node?.type === "element" && (tag === undefined || node.tagName === tag);
const isBlank = (node: RootContent | ElementContent) => node.type === "text" && node.value.trim() === "";

/** Table rows with no text at all (a trailing empty row in pasted tables). */
function dropEmptyRows(tree: Root) {
    visit(tree, "element", (node, index, parent) => {
        if (node.tagName === "tr" && parent && index !== undefined && toString(node).trim() === "") {
            parent.children.splice(index, 1);
            return index;
        }
    });
}

/**
 * Wraps tables so they scroll sideways on narrow screens. The wrapper is focusable (like the code
 * blocks' <pre>) so keyboard users can scroll it too.
 */
function wrapTables(tree: Root) {
    visit(tree, "element", (node, index, parent) => {
        if (node.tagName !== "table" || !parent || index === undefined) return;
        const wrapper = parent as Element;
        if (wrapper.type === "element" && String(wrapper.properties.className).includes("prose-table")) return;
        parent.children[index] = el("div", { className: ["prose-table"], tabIndex: 0 }, [node]);
    });
}

/** A paragraph holding only an image becomes a numbered figure (a gray slot when the file is missing). */
function figures(tree: Root, options: RenderOptions) {
    let count = 0;
    visit(tree, "element", (node, index, parent) => {
        if (node.tagName !== "p" || !parent || index === undefined) return;
        const content = node.children.filter((child) => !isBlank(child));
        const image = content[0];
        if (content.length !== 1 || !isElement(image, "img")) return;
        count += 1;
        const src = String(image.properties.src ?? "");
        const alt = String(image.properties.alt ?? "").trim();
        const local = src.startsWith("/");
        const present = !local || options.assetExists(decodeURIComponent(src));
        const media = present
            ? el("img", { src, alt, loading: "lazy", decoding: "async" })
            : el("div", { className: ["figure-slot"], role: "img", ariaLabel: alt || "Image not available yet" }, [
                  text("image coming soon"),
              ]);
        const caption = el("figcaption", {}, [text(alt ? `Fig. ${count} ${alt}` : `Fig. ${count}`)]);
        parent.children[index] = el("figure", {}, [media, caption]);
    });
}

/** Fenced code: highlighted <pre> under a bar with the language and a Copy button. */
async function codeBlocks(tree: Root) {
    const blocks: { parent: Element | Root; index: number; code: Element }[] = [];
    visit(tree, "element", (node, index, parent) => {
        const code = node.children[0];
        if (node.tagName === "pre" && isElement(code, "code") && parent && index !== undefined)
            blocks.push({ parent: parent as Element | Root, index, code });
    });
    for (const { parent, index, code } of blocks) {
        const classes = (code.properties.className as string[] | undefined) ?? [];
        const named = classes.find((name) => name.startsWith("language-"))?.slice("language-".length);
        const lang = fenceLanguage(named);
        const source = toString(code).replace(/\n$/, "");
        const pre = await highlightToHast(source, lang);
        parent.children[index] = el("div", { className: ["code-block"] }, [
            el("div", { className: ["code-bar"] }, [
                el("span", {}, [text(lang)]),
                el("button", { type: "button", className: ["code-copy"], dataCopy: "" }, [text("Copy")]),
            ]),
            pre,
        ]);
    }
}

/**
 * A first "## Problem" section becomes a callout box: the heading turns into a label, and the
 * section's content (up to the next h2 or rule) moves inside the box.
 */
function problemCallout(tree: Root) {
    const first = tree.children.findIndex((node) => isElement(node, "h2"));
    const heading = tree.children[first];
    if (first === -1 || !isElement(heading) || toString(heading).trim().toLowerCase() !== "problem") return;
    let end = first + 1;
    while (end < tree.children.length) {
        const node = tree.children[end];
        if (isElement(node, "h2") || isElement(node, "hr")) break;
        end += 1;
    }
    const body = tree.children.slice(first + 1, end).filter((node) => !isBlank(node)) as ElementContent[];
    const corners = ["tl", "tr", "bl", "br"].map((corner) =>
        el("span", { className: ["callout-corner", `callout-corner-${corner}`], ariaHidden: "true" }),
    );
    const callout = el("section", { className: ["callout"], id: heading.properties.id, ariaLabel: "Problem" }, [
        ...corners,
        el("p", { className: ["callout-label"] }, [text(toString(heading).trim())]),
        ...body,
    ]);
    tree.children.splice(first, end - first, callout);
}

/** The "On this page" entries: every h2, with h3 children only past eight h2 headings. */
function tableOfContents(tree: Root): TocItem[] {
    const h2: TocItem[] = [];
    const withH3: TocItem[] = [];
    for (const node of tree.children) {
        if (!isElement(node) || (node.tagName !== "h2" && node.tagName !== "h3")) continue;
        const item: TocItem = { id: String(node.properties.id ?? ""), label: toString(node).trim(), children: [] };
        if (node.tagName === "h2") {
            h2.push(item);
            withH3.push({ ...item, children: [] });
        } else if (withH3.length > 0) withH3[withH3.length - 1].children.push(item);
    }
    return h2.length > TOC_H3_AFTER ? withH3 : h2;
}

/** Renders a post body (front matter already removed). */
export async function renderMarkdown(markdown: string, options: RenderOptions): Promise<RenderResult> {
    let toc: TocItem[] = [];
    const processor = unified()
        .use(remarkParse)
        .use(remarkGfm)
        .use(remarkRehype)
        .use(rehypeSlug)
        .use(() => async (tree: Root) => {
            dropEmptyRows(tree);
            wrapTables(tree);
            figures(tree, options);
            await codeBlocks(tree);
            problemCallout(tree);
            toc = tableOfContents(tree);
        })
        .use(rehypeStringify);
    const html = String(await processor.process(convertObsidianEmbeds(markdown, options.slug)));
    return { html, toc };
}
