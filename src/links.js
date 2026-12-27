// The royal blue bridal site. The deploy workflow publishes it in the "bridal" folder,
// next to this site. Set VITE_BRIDAL_URL to point somewhere else (for example in local dev).
export const BRIDAL_URL = import.meta.env.VITE_BRIDAL_URL || "./bridal/";
