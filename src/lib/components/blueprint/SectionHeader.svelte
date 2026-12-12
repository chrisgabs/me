<!-- "[01] ABOUT ————" : number in accent, mono uppercase label, hairline filling the row. -->
<script lang="ts">
    import { cn } from "$lib/utils";

    type Props = {
        /** Two-digit section number, e.g. "01". */
        number: string;
        label: string;
        /** Spacing below the header differs per section (24 to 32px). */
        class?: string;
        id?: string;
    };

    let { number, label, class: className, id }: Props = $props();
</script>

<div class={cn("flex items-center gap-[14px] font-mono text-[12px] font-medium leading-[normal]", className)}>
    <span aria-hidden="true" class="text-accent">[{number}]</span>
    <h2 {id} class="uppercase tracking-[.08em]">{label}</h2>
    <span aria-hidden="true" class="h-px flex-1 bg-line"></span>
</div>
