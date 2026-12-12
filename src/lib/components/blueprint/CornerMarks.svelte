<!-- Four small squares on the corners of the nearest positioned ancestor (cards, avatar box). -->
<script lang="ts">
    const corners = [
        "left-[-4px] top-[-4px]",
        "right-[-4px] top-[-4px]",
        "bottom-[-4px] left-[-4px]",
        "bottom-[-4px] right-[-4px]",
    ];
</script>

{#each corners as corner (corner)}
    <!-- box-content: 7px plus the 1px border, as in the design (which has no global border-box). -->
    <span aria-hidden="true" class="absolute box-content h-[7px] w-[7px] border border-ink bg-paper {corner}"></span>
{/each}
