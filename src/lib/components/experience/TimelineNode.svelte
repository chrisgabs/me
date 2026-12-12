<!-- 9px square on the timeline rule: filled accent for the current role, outlined otherwise. -->
<script lang="ts">
    let { current = false }: { current?: boolean } = $props();
</script>

<span
    aria-hidden="true"
    class="absolute left-[-5px] top-[5px] h-[9px] w-[9px] {current ? 'bg-accent' : 'border border-ink bg-paper'}"
></span>
