import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Real sign-in runs through Supabase when both public values are set.
// Without them the site stays in demo mode and keeps accounts in this browser.
export const AUTH_ENABLED = Boolean(url && anonKey);

export const supabase = AUTH_ENABLED
  ? createClient(url, anonKey, {
      auth: {
        flowType: "pkce",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;

// Where Supabase sends the browser back after Google sign in or a password email.
// The hash is left out on purpose: the app uses hash routes.
export const authBaseUrl = () => `${window.location.origin}${window.location.pathname}`;

// Turn a typed phone number into the +country format that SMS sign in needs.
// A 10-digit number is taken as an Indian number (+91).
export const toE164 = (raw) => {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.length === 12 && digits.startsWith("91")) return `+${digits}`;
  return digits ? `+${digits}` : "";
};

const ERROR_TEXT = {
  "Invalid login credentials": "Email or password is not correct.",
  "Email not confirmed": "Check your email to confirm your account first.",
  "User already registered": "An account with this email already exists. Sign in instead.",
  "Password should be at least 6 characters": "Use at least 6 characters.",
  "New password should be different from the old password": "Use a new password that is different from the old one.",
  "For security purposes, you can only request this after": "Please wait a moment, then try again.",
  "Signups not allowed for this instance": "New sign ups are switched off.",
  "Phone signups are disabled": "Phone sign in is not switched on yet.",
  "Unsupported phone provider": "Phone sign in is not switched on yet.",
  "Failed to fetch": "Cannot reach the sign-in service. Check your connection and try again.",
};

export const authError = (error, fallback = "Something went wrong. Try again.") => {
  const msg = String(error?.message || "");
  if (!msg) return fallback;
  const hit = Object.keys(ERROR_TEXT).find((k) => msg.toLowerCase().includes(k.toLowerCase()));
  return hit ? ERROR_TEXT[hit] : msg;
};
