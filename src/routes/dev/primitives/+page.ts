import { dev } from "$app/environment";
import { error } from "@sveltejs/kit";

// Scratch page for the Blueprint primitives; only available in `npm run dev`.
export function load() {
    if (!dev) error(404, "Not found");
}
