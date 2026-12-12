<script lang="ts">
    import PixelAvatar from "$lib/components/about/PixelAvatar.svelte";
    import SectionHeader from "$lib/components/blueprint/SectionHeader.svelte";

    let { number, heading }: { number: string; heading: string } = $props();
</script>

<section id="about" class="px-5 py-10 min-[900px]:px-[clamp(20px,4vw,48px)] min-[900px]:pb-12 min-[900px]:pt-14">
    <SectionHeader {number} label={heading} class="mb-6 min-[900px]:mb-7" />
    <div class="flex flex-wrap items-start gap-7 min-[900px]:gap-8">
        <div class="min-w-0 flex-[1_1_320px]">
            <p class="text-[22px] font-medium leading-[1.3] tracking-[-0.015em] min-[900px]:text-[26px]">
                Passionate about tackling challenges, automating processes, and building fun and meaningful
                applications.
            </p>
            <p
                class="mt-[18px] text-[16px] font-normal leading-[1.65] text-copy min-[900px]:mt-[22px] min-[900px]:max-w-[560px]"
            >
                I'm currently situated in the Philippines, where I build innovative and scalable software solutions to
                improve transportation and create job opportunities for the Filipino people. Connect with me to
                collaborate and create impactful software together.
            </p>
        </div>
        <!-- Beside the text on wide screens (pushed right); centred when it wraps below. -->
        <div class="mx-auto w-[196px] flex-none">
            <PixelAvatar />
        </div>
    </div>
</section>
