import { describe, expect, it } from "vitest";
import { FrontMatterError, validateFrontMatter } from "./frontMatter";
import { fenceLanguage } from "./highlight";
import { renderMarkdown } from "./markdown";
import { convertObsidianEmbeds, postAssetUrl } from "./obsidian";
import { adjacentPosts, loadPosts, parsePost, sortPosts, toSummary } from "./posts";
import { postTags } from "./tags";
import { readingMinutes } from "./readingTime";

const post = (front: string, body = "Hello.") => `---\n${front}\n---\n${body}\n`;
const basic = 'title: "A post"\ndescription: "One sentence."\ndate: "2025-11-16"';

describe("front matter validation", () => {
    it("accepts the required fields and fills the optional ones", () => {
        expect(validateFrontMatter({ title: "T", description: "D", date: "2025-11-16" }, "a.md")).toEqual({
            title: "T",
            description: "D",
            date: "2025-11-16",
            tags: [],
            hidden: false,
        });
    });

    it("keeps tags and the hidden flag", () => {
        const meta = validateFrontMatter(
            { title: "T", description: "D", date: "2025-11-16", tags: ["Redis", " Go "], hidden: true },
            "a.md",
        );
        expect(meta.tags).toEqual(["Redis", "Go"]);
        expect(meta.hidden).toBe(true);
    });

    it("reads an unquoted YAML date (parsed as a Date) as YYYY-MM-DD", () => {
        expect(parsePost("x/a-post.md", post("title: T\ndescription: D\ndate: 2025-11-16")).date).toBe("2025-11-16");
    });

    it.each([
        [{ description: "D", date: "2025-11-16" }, /"title" is required/],
        [{ title: "  ", description: "D", date: "2025-11-16" }, /"title" is required/],
        [{ title: "T", date: "2025-11-16" }, /"description" is required/],
        [{ title: "T", description: "D" }, /"date" is required/],
        [{ title: "T", description: "D", date: "16/11/2025" }, /YYYY-MM-DD/],
        [{ title: "T", description: "D", date: "2025-02-30" }, /YYYY-MM-DD/],
        [{ title: "T", description: "D", date: "2025-11-16", tags: "Redis" }, /"tags"/],
        [{ title: "T", description: "D", date: "2025-11-16", tags: ["ok", 3] }, /"tags"/],
        [{ title: "T", description: "D", date: "2025-11-16", hidden: "yes" }, /"hidden"/],
    ])("rejects %o", (data, message) => {
        expect(() => validateFrontMatter(data, "posts/a.md")).toThrow(FrontMatterError);
        expect(() => validateFrontMatter(data, "posts/a.md")).toThrow(message);
    });

    it("names the file in the error", () => {
        expect(() => validateFrontMatter({}, "posts/broken.md")).toThrow(/^posts\/broken\.md: /);
    });

    it("rejects a file name that is not kebab-case", () => {
        expect(() => parsePost("x/Redis_SDR.md", post(basic))).toThrow(/kebab-case/);
    });
});

describe("sorting and hidden posts", () => {
    const files = {
        "/w/older.md": post('title: "Older"\ndescription: "D"\ndate: "2024-01-02"\ntags: [Go]'),
        "/w/newest.md": post('title: "Newest"\ndescription: "D"\ndate: "2025-12-01"\ntags: [Redis, Go]'),
        "/w/secret.md": post('title: "Secret"\ndescription: "D"\ndate: "2025-12-31"\nhidden: true'),
        "/w/b-same-day.md": post('title: "B same day"\ndescription: "D"\ndate: "2025-06-01"'),
        "/w/a-same-day.md": post('title: "A same day"\ndescription: "D"\ndate: "2025-06-01"'),
    };

    it("sorts newest first, then by title", () => {
        expect(loadPosts(files).map((p) => p.slug)).toEqual(["newest", "a-same-day", "b-same-day", "older"]);
        expect(
            sortPosts([
                { date: "2020-01-01", title: "x" },
                { date: "2021-01-01", title: "y" },
            ])[0].title,
        ).toBe("y");
    });

    it("leaves hidden posts out unless asked", () => {
        expect(loadPosts(files).some((p) => p.slug === "secret")).toBe(false);
        expect(loadPosts(files, { includeHidden: true })[0].slug).toBe("secret");
    });

    it("finds the older (previous) and newer (next) neighbours", () => {
        const list = loadPosts(files).map(toSummary);
        const middle = adjacentPosts(list, "a-same-day");
        expect(middle.previous?.slug).toBe("b-same-day");
        expect(middle.next?.slug).toBe("newest");
        expect(adjacentPosts(list, "newest").next).toBeNull();
        expect(adjacentPosts(list, "older").previous).toBeNull();
        expect(adjacentPosts(list, "secret")).toEqual({ previous: null, next: null });
    });

    it("summaries drop the body; tags come in order of first use", () => {
        const list = loadPosts(files).map(toSummary);
        expect(list[0]).not.toHaveProperty("body");
        expect(postTags(list)).toEqual(["Redis", "Go"]);
    });
});

describe("reading time", () => {
    const words = (n: number) => Array.from({ length: n }, (_, i) => `word${i}`).join(" ");

    it("is at least one minute", () => {
        expect(readingMinutes("")).toBe(1);
        expect(readingMinutes("Short.")).toBe(1);
    });

    it("rounds prose up at 200 words a minute", () => {
        expect(readingMinutes(words(200))).toBe(1);
        expect(readingMinutes(words(201))).toBe(2);
        expect(readingMinutes(words(1000))).toBe(5);
    });

    it("counts code at half weight, including fences indented in lists", () => {
        const code = (n: number, indent = "") => `${indent}\`\`\`go\n${indent}${words(n)}\n${indent}\`\`\``;
        expect(readingMinutes(`${words(200)}\n\n${code(200)}`)).toBe(2); // 200 + 100
        expect(readingMinutes(`${words(100)}\n\n${code(200)}`)).toBe(1); // 100 + 100
        expect(readingMinutes(`1. Step:\n${code(400, "    ")}`)).toBe(2); // 2 + 200
    });

    it("ignores list markers, table pipes and rules", () => {
        expect(readingMinutes(`- ${words(150)}\n\n| a | b |\n| - | - |\n\n---\n\n${words(50)}`)).toBe(2);
        // 150 + 2 + 50 = 202 words → 2 minutes
    });
});

describe("Obsidian image embeds", () => {
    it("becomes a standard image under /writing/<slug>/, encoded", () => {
        expect(convertObsidianEmbeds("![[Pasted image 20251206143957.png]]", "redis")).toBe(
            "![](</writing/redis/Pasted%20image%2020251206143957.png>)",
        );
    });

    it("uses the alias as alt text, but not a size alias", () => {
        expect(convertObsidianEmbeds("![[map.png|Fig of [cells]]]", "s")).toContain("![Fig of \\[cells");
        expect(convertObsidianEmbeds("![[map.png|The four entities]]", "s")).toBe(
            "![The four entities](</writing/s/map.png>)",
        );
        expect(convertObsidianEmbeds("![[map.png|300]]", "s")).toBe("![](</writing/s/map.png>)");
        expect(convertObsidianEmbeds("![[map.png|300x200]]", "s")).toBe("![](</writing/s/map.png>)");
    });

    it("leaves code fences and inline code alone", () => {
        const md = "```\n![[a.png]]\n```\nUse `![[b.png]]` like ![[c.png]].";
        expect(convertObsidianEmbeds(md, "s")).toBe(
            "```\n![[a.png]]\n```\nUse `![[b.png]]` like ![](</writing/s/c.png>).",
        );
    });

    it("builds asset URLs from the slug", () => {
        expect(postAssetUrl("my-post", "a b.png")).toBe("/writing/my-post/a%20b.png");
    });
});

describe("rendering", () => {
    const render = (md: string, assets: string[] = []) =>
        renderMarkdown(md, { slug: "s", assetExists: (path) => assets.includes(path) });

    it("turns an Obsidian embed into a figure, or a gray slot when the file is missing", async () => {
        const missing = await render("![[a b.png|The diagram]]");
        expect(missing.html).toContain('<div class="figure-slot" role="img" aria-label="The diagram">');
        expect(missing.html).toContain("<figcaption>Fig. 1 The diagram</figcaption>");
        const present = await render("![[a b.png|The diagram]]", ["/writing/s/a b.png"]);
        expect(present.html).toContain('<img src="/writing/s/a%20b.png" alt="The diagram"');
    });

    it("drops empty table rows and wraps tables", async () => {
        const { html } = await render("| a | b |\n| - | - |\n| 1 | 2 |\n|   |   |\n");
        expect(html).toContain('<div class="prose-table" tabindex="0"><table>');
        expect(html.match(/<tr>/g)).toHaveLength(2);
    });

    it("highlights code under a bar with the language and a Copy button; no language is text", async () => {
        const { html } = await render("```go\nfunc Run() error { return nil }\n```\n\n```\nKey: geo:{h3}\n```");
        expect(html).toContain(
            '<div class="code-bar"><span>go</span><button type="button" class="code-copy" data-copy="">Copy</button></div>',
        );
        expect(html).toContain('<span style="color:#0F766E">func</span>');
        expect(html).toContain("font-weight:500");
        expect(html).toContain("<span>text</span>");
        expect(fenceLanguage("Go")).toBe("go");
        expect(fenceLanguage("not-a-language")).toBe("text");
    });

    it("turns a first Problem section into a callout and lists the other h2 headings", async () => {
        const { html, toc } = await render(
            "## Problem\n\nBuild it.\n\n## Introduction\n\nText.\n\n### Detail\n\n## Setup\n",
        );
        expect(html).toMatch(/^<section class="callout" id="problem" aria-label="Problem">/);
        expect(html).toContain('<p class="callout-label">Problem</p>');
        expect(html).not.toContain('<h2 id="problem"');
        expect(toc).toEqual([
            { id: "introduction", label: "Introduction", children: [] },
            { id: "setup", label: "Setup", children: [] },
        ]);
    });

    it("adds h3 children to the list only past eight h2 headings", async () => {
        const md = Array.from({ length: 9 }, (_, i) => `## Part ${i}\n\n### Sub ${i}\n`).join("\n");
        const { toc } = await render(md);
        expect(toc).toHaveLength(9);
        expect(toc[0].children).toEqual([{ id: "sub-0", label: "Sub 0", children: [] }]);
    });
});

describe("posts in src/lib/content/writing", () => {
    const files = import.meta.glob<string>("/src/lib/content/writing/*.md", {
        query: "?raw",
        import: "default",
        eager: true,
    });

    it("all have valid front matter and kebab-case names", () => {
        expect(Object.keys(files).length).toBeGreaterThan(0);
        for (const [path, raw] of Object.entries(files)) expect(() => parsePost(path, raw), path).not.toThrow();
    });

    it("the Redis sample post stays hidden until its images exist", () => {
        const sample = parsePost(
            "/src/lib/content/writing/redis-zset-supply-demand-tracker.md",
            files["/src/lib/content/writing/redis-zset-supply-demand-tracker.md"],
        );
        expect(sample.hidden).toBe(true);
        expect(sample.readingMinutes).toBe(7);
        expect(loadPosts(files).some((p) => p.slug === sample.slug)).toBe(false);
    });
});
