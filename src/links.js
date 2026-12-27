// The main dailywear site. It sits one folder above this bridal site: on Vercel the
// bridal site is at "/bridal/" and the main site is at "/". Set VITE_MAIN_URL to point
// somewhere else (for example in local dev).
export const MAIN_URL = import.meta.env.VITE_MAIN_URL || "../";
