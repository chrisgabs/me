/** @type {import('tailwindcss').Config} */
const config = {
    jit: true,
    darkMode: ["class"],
    content: ["./src/**/*.{html,js,svelte,ts}"],
    future: {
        // Hover styles only where a real pointer can hover (no sticky hover on touch).
        hoverOnlyWhenSupported: true,
    },
    safelist: ["dark"],
    theme: {
        container: {
            center: true,
            padding: "2rem",
            screens: {
                "2xl": "1400px",
            },
        },
        extend: {
            colors: {
                // Blueprint palette (see src/app.css). accent and the shadcn names below share it.
                paper: "rgb(var(--bp-paper) / <alpha-value>)",
                ink: "rgb(var(--bp-ink) / <alpha-value>)",
                copy: "rgb(var(--bp-copy) / <alpha-value>)",
                subtle: "rgb(var(--bp-subtle) / <alpha-value>)",
                line: "rgb(var(--bp-line) / <alpha-value>)",
                surface: "rgb(var(--bp-surface) / <alpha-value>)",
                tint: "rgb(var(--bp-tint) / <alpha-value>)",
                status: "rgb(var(--bp-status) / <alpha-value>)",
                iris: "rgb(var(--bp-iris) / <alpha-value>)",
                border: "rgb(var(--border) / <alpha-value>)",
                input: "rgb(var(--input) / <alpha-value>)",
                ring: "rgb(var(--ring) / <alpha-value>)",
                background: "rgb(var(--background) / <alpha-value>)",
                foreground: "rgb(var(--foreground) / <alpha-value>)",
                primary: {
                    DEFAULT: "rgb(var(--primary) / <alpha-value>)",
                    foreground: "rgb(var(--primary-foreground) / <alpha-value>)",
                },
                secondary: {
                    DEFAULT: "rgb(var(--secondary) / <alpha-value>)",
                    foreground: "rgb(var(--secondary-foreground) / <alpha-value>)",
                },
                destructive: {
                    DEFAULT: "rgb(var(--destructive) / <alpha-value>)",
                    foreground: "rgb(var(--destructive-foreground) / <alpha-value>)",
                },
                muted: {
                    DEFAULT: "rgb(var(--muted) / <alpha-value>)",
                    foreground: "rgb(var(--muted-foreground) / <alpha-value>)",
                },
                accent: {
                    DEFAULT: "rgb(var(--accent) / <alpha-value>)",
                    foreground: "rgb(var(--accent-foreground) / <alpha-value>)",
                },
                popover: {
                    DEFAULT: "rgb(var(--popover) / <alpha-value>)",
                    foreground: "rgb(var(--popover-foreground) / <alpha-value>)",
                },
                card: {
                    DEFAULT: "rgb(var(--card) / <alpha-value>)",
                    foreground: "rgb(var(--card-foreground) / <alpha-value>)",
                },
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
            fontFamily: {
                // The design's exact stacks: symbols the fonts lack (↗ → ■) fall back to the same fonts as in the design.
                sans: ["'Space Grotesk'", "sans-serif"],
                mono: ["'IBM Plex Mono'", "monospace"],
            },
        },
    },
    corePlugins: {
        aspectRatio: false,
    },
    plugins: [
        require("@tailwindcss/aspect-ratio"),
        // ...
    ],
};

export default config;
