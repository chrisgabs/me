<script lang="ts">
    interface Props {
        title: string;
        description: string;
        url?: string;
        imageUrl?: string;
        datePublished?: string;
        technologies?: string[];
        githubUrl?: string;
        demoUrl?: string;
    }

    // KNOWN BUG (pre-existing): Svelte does not evaluate expressions inside the raw-text
    // <script type="application/ld+json"> below, so the page ships the literal JSON.stringify(...)
    // source and none of these props are used. SEO.svelte has the same problem. Fix with
    // {@html} when the head/SEO is reworked.
    /* eslint-disable @typescript-eslint/no-unused-vars */
    let {
        title,
        description,
        url = "https://cbayquen.com/projects",
        imageUrl = "",
        datePublished = new Date().toISOString().split("T")[0],
        technologies = [],
        githubUrl = "",
        demoUrl = "",
    }: Props = $props();
    /* eslint-enable @typescript-eslint/no-unused-vars */
</script>

<svelte:head>
    <script type="application/ld+json">
  {
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      "name": title,
      "description": description,
      "codeRepository": githubUrl || null,
      "url": url,
      "datePublished": datePublished,
      "programmingLanguage": {
        "@type": "ComputerLanguage",
        "name": technologies.join(", ")
      },
      "image": imageUrl || null,
      "author": {
        "@type": "Person",
        "name": "Christian Bayquen",
        "url": "https://cbayquen.com"
      },
      ...(demoUrl ? {
        "potentialAction": {
          "@type": "ViewAction",
          "target": demoUrl
        }
      } : {})
    })
  }
    </script>
</svelte:head>
