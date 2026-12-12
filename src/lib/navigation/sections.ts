/** The main page's sections, in page order. Both navs and the scroll-spy use this list. */
export const SECTIONS = [
    { id: "about", label: "About", number: "01" },
    { id: "work", label: "Experience", number: "02" },
    { id: "projects", label: "Projects", number: "03" },
    { id: "writing", label: "Writing", number: "04" },
] as const;

export type SectionId = (typeof SECTIONS)[number]["id"];
