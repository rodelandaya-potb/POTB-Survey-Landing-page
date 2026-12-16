import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Read the link type BEFORE the client consumes (and clears) the URL hash.
// Invitation emails land here with #access_token=...&type=invite
const hash = typeof window !== "undefined" ? window.location.hash : "";
export const landing = {
  invite: /[#&]type=(invite|recovery)\b/.test(hash) && hash.includes("access_token"),
  linkError: /[#&]error=/.test(hash) ? "This link is invalid or has expired. Ask an admin to send you a new invitation." : "",
};

export const isConfigured = Boolean(url && key);
export const supabase = isConfigured ? createClient(url, key) : null;
