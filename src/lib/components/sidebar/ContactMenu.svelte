<script lang="ts">
    import * as DropdownMenu from "$lib/components/ui/dropdown-menu";
    import { Separator } from "$lib/components/ui/separator";
    import { Check, ClipboardCopy, Mail, MailPlus } from "lucide-svelte";

    interface Props {
        /** Whether the menu is open. Bindable, so other parts of the sidebar can open it. */
        open?: boolean;
    }

    let { open = $bindable(false) }: Props = $props();

    let copiedToClipboard: boolean = $state(false);

    // Closing the menu resets the "Copied" state.
    $effect.pre(() => {
        if (!open) {
            copiedToClipboard = false;
        }
    });

    function copyTextToClipboard(text: string) {
        try {
            navigator.clipboard.writeText(text).then(() => {
                copiedToClipboard = true;
            });
            return true;
        } catch (error) {
            console.error("Error copying text to clipboard:", error);
            return false;
        }
    }
</script>

<DropdownMenu.Root bind:open preventScroll={false} closeOnItemClick={false}>
    <DropdownMenu.Trigger id="email-trigger" class="flex items-center gap-1">
        <Mail size={17} />
        <span>Email</span>
    </DropdownMenu.Trigger>
    <DropdownMenu.Content
        side="top"
        sideOffset={10}
        class="flex flex-col gap-1 shadow-none border-slate-500 rounded-none"
    >
        <DropdownMenu.Label><span id="email">cbayquen.dev@gmail.com</span></DropdownMenu.Label>
        <Separator class="bg-slate-500"></Separator>
        <DropdownMenu.Item>
            <a href="mailto:cbayquen.dev@gmail.com?subject=Let's Connect!" class="flex gap-2 items-center w-full">
                <MailPlus size={16} />
                Open in email app
            </a>
        </DropdownMenu.Item>
        <DropdownMenu.Item>
            <button
                onclick={() => copyTextToClipboard("cbayquen.dev@gmail.com")}
                class="flex gap-2 items-center w-full {copiedToClipboard ? 'text-green-700' : ''}"
            >
                {#if copiedToClipboard}
                    <!-- <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-clipboard-check"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/></svg> -->
                    <Check size={16} />
                    Copied to clipboard
                {:else}
                    <ClipboardCopy size={16} />
                    Copy to clipboard
                {/if}
            </button>
        </DropdownMenu.Item>
    </DropdownMenu.Content>
</DropdownMenu.Root>
