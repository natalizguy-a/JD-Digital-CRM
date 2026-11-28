import { createClient } from "@supabase/supabase-js";

// Public values: the project URL and the publishable key are safe in the browser (RLS protects the data).
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || "https://awyahcijnpenlpqfslcn.supabase.co";
export const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_YEmGftuqcmxmeKM35MY4kw_suaa9mDz";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
});

// Calls a Netlify Function with the user's access token. Streams text when onText is given.
export async function callApi(path, body, onText, signal) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const res = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status}).`;
    try { msg = (await res.json()).error || msg; } catch { /* not JSON */ }
    if (res.status === 404) msg = "This feature needs the deployed site (Netlify Functions).";
    throw new Error(msg);
  }
  if (!onText) return res.json();
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    onText(dec.decode(value, { stream: true }));
  }
}
