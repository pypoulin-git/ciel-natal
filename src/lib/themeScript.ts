// Shared by the server layout (inline <head> script) and the client theme
// provider. Plain module on purpose: a constant exported from a "use client"
// file reaches server components as a client reference, not as a string.

export const THEME_STORAGE_KEY = "ciel-natal-theme";
export const THEME_MEDIA = "(prefers-color-scheme: light)";

/**
 * Runs before paint so the right palette is on the first frame (no flash).
 * A stored "light"/"dark" wins; otherwise the device setting decides.
 */
export const THEME_INIT_SCRIPT = `try{var p=localStorage.getItem("${THEME_STORAGE_KEY}");var t=p==="light"||p==="dark"?p:(matchMedia("${THEME_MEDIA}").matches?"light":"dark");var d=document.documentElement;d.dataset.theme=t;d.style.colorScheme=t}catch(e){}`;
