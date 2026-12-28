const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Real sign-in runs through Supabase when both public values are set.
// Without them the site shows "Sign in is not set up yet" and sign-in is disabled.
export const AUTH_ENABLED = Boolean(url && anonKey);

let clientPromise = null;

// Load Supabase only when it is first needed, so the page can render faster.
export const getSupabase = () => {
  if (!AUTH_ENABLED) return Promise.resolve(null);
  if (!clientPromise) {
    clientPromise = import("@supabase/supabase-js").then(({ createClient }) =>
      createClient(url, anonKey, {
        auth: {
          flowType: "pkce",
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      })
    );
  }
  return clientPromise;
};

// Where Supabase sends the browser back after Google sign in or a password email.
// The hash is left out on purpose: the app uses hash routes.
export const authBaseUrl = () => `${window.location.origin}${window.location.pathname}`;

const ERROR_TEXT = {
  "Invalid login credentials": "Email or password is not correct.",
  "Email not confirmed": "Check your email to confirm your account first.",
  "User already registered": "An account with this email already exists. Sign in instead.",
  "Password should be at least 6 characters": "Use at least 6 characters.",
  "New password should be different from the old password": "Use a new password that is different from the old one.",
  "For security purposes, you can only request this after": "Please wait a moment, then try again.",
  "Signups not allowed for this instance": "New sign ups are switched off.",
  "Failed to fetch": "Cannot reach the sign-in service. Check your connection and try again.",
};

export const authError = (error, fallback = "Something went wrong. Try again.") => {
  const msg = String(error?.message || "");
  if (!msg) return fallback;
  const hit = Object.keys(ERROR_TEXT).find((k) => msg.toLowerCase().includes(k.toLowerCase()));
  return hit ? ERROR_TEXT[hit] : msg;
};
