// The Copy buttons in a post's code blocks (rendered into the Markdown HTML at build time): one click
// listener on the post body copies the block's code and shows "Copied" for 1.5s. A live region
// announces the result.

const COPIED_MS = 1500;

export function copyCode(node: HTMLElement) {
    const status = document.createElement("span");
    status.className = "sr-only";
    status.setAttribute("aria-live", "polite");
    node.after(status);
    const timers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();

    async function onclick(event: MouseEvent) {
        const button = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-copy]");
        const code = button?.closest(".code-block")?.querySelector("pre");
        if (!button || !code) return;
        let label = "Copied";
        try {
            await navigator.clipboard.writeText(code.textContent ?? "");
        } catch {
            label = "Copy failed";
        }
        button.textContent = label;
        status.textContent = label === "Copied" ? "Code copied to the clipboard" : "Could not copy the code";
        clearTimeout(timers.get(button));
        timers.set(
            button,
            setTimeout(() => {
                button.textContent = "Copy";
                status.textContent = "";
            }, COPIED_MS),
        );
    }

    node.addEventListener("click", onclick);
    return {
        destroy() {
            node.removeEventListener("click", onclick);
            for (const timer of timers.values()) clearTimeout(timer);
            status.remove();
        },
    };
}
