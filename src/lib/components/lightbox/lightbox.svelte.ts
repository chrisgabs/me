// The one shared lightbox: ProjectCard galleries and archive thumbnails call `lightbox.open(...)`,
// and the root layout renders <Lightbox> from this state.

class LightboxState {
    images: string[] = $state([]);
    title = $state("");
    index = $state(0);
    isOpen = $state(false);
    /** Focus returns here on close (the thumbnail or gallery that opened the lightbox). */
    #opener: HTMLElement | null = null;

    open(images: string[], title: string, index = 0, opener?: HTMLElement | null) {
        if (images.length === 0) return;
        this.images = images;
        this.title = title;
        this.index = Math.min(Math.max(index, 0), images.length - 1);
        this.#opener = opener ?? (document.activeElement as HTMLElement | null);
        this.isOpen = true;
    }

    close() {
        this.isOpen = false;
        const opener = this.#opener;
        this.#opener = null;
        opener?.focus();
    }
}

export const lightbox = new LightboxState();
