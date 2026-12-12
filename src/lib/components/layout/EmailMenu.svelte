<!-- "Email" link button that opens a small menu: the address, compose, and copy to clipboard. -->
<script lang="ts">
    import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
    import { cn } from "$lib/utils";

    const EMAIL = "cbayquen.dev@gmail.com";

    let { triggerClass }: { triggerClass?: string } = $props();

    let open = $state(false);
    let copied = $state(false);

    // Closing the menu resets the "Copied" state.
    $effect.pre(() => {
        if (!open) copied = false;
    });

    async function copyAddress() {
        try {
            await navigator.clipboard.writeText(EMAIL);
            copied = true;
        } catch (error) {
            console.error("Error copying text to clipboard:", error);
        }
    }

    // Menu items: accent text when highlighted, no fill (overrides the generated bg-accent highlight).
    const itemClass =
        "rounded-none px-3 py-2 font-mono text-[12px] font-medium leading-[normal] text-ink data-[highlighted]:bg-transparent data-[highlighted]:text-accent";
</script>

<!-- portal={null}: the menu stays inside the header landmark instead of the end of <body>. -->
<DropdownMenu.Root bind:open preventScroll={false} closeOnItemClick={false} portal={null}>
    <DropdownMenu.Trigger
        id="email-trigger"
        class={cn(
            "inline-flex items-start border border-ink bg-surface px-[10px] py-[6px] font-mono text-[12px] font-medium leading-[normal] text-ink",
            "transition-[color,border-color] duration-150 ease-[ease] hover:border-accent hover:text-accent",
            "data-[state=open]:border-accent data-[state=open]:text-accent",
            triggerClass,
        )}
    >
        Email
    </DropdownMenu.Trigger>
    <DropdownMenu.Content
        side="top"
        align="start"
        sideOffset={8}
        class="flex flex-col rounded-none border border-ink bg-surface p-0 shadow-none"
    >
        <DropdownMenu.Label
            class="border-b border-line px-3 py-2 font-mono text-[12px] font-normal leading-[normal] text-subtle"
        >
            <span id="email">{EMAIL}</span>
        </DropdownMenu.Label>
        <DropdownMenu.Item class={itemClass} href="mailto:{EMAIL}?subject=Let's Connect!">
            Compose email
        </DropdownMenu.Item>
        <DropdownMenu.Item class={cn(itemClass, copied && "text-accent")} on:click={copyAddress}>
            {copied ? "Copied to clipboard ✓" : "Copy address"}
        </DropdownMenu.Item>
    </DropdownMenu.Content>
</DropdownMenu.Root>
