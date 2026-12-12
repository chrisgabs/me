/** Gallery entries are image or video paths; anything that is not a known image format is a video. */
export function isImage(src: string): boolean {
    return /\.(webp|png|jpe?g|gif|avif|svg)$/i.test(src);
}
