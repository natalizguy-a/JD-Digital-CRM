// Verifies the caller's Supabase access token and reads their role (RLS lets a user read only their own profile).
// Uses only the project URL and the publishable key: the secret key is never needed.
import { json } from "./groq.mjs";

export const SUPABASE_URL = process.env.SUPABASE_URL || "https://awyahcijnpenlpqfslcn.supabase.co";
export const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || "sb_publishable_YEmGftuqcmxmeKM35MY4kw_suaa9mDz";

export async function getCaller(req) {
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return null;
  const headers = { apikey: SUPABASE_KEY, authorization: `Bearer ${token}` };
  const u = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers });
  if (!u.ok) return null;
  const user = await u.json();
  if (!user?.id) return null;
  const p = await fetch(`${SUPABASE_URL}/rest/v1/profiles?select=role&id=eq.${encodeURIComponent(user.id)}`, { headers });
  const rows = p.ok ? await p.json() : [];
  return { id: user.id, email: user.email, role: rows[0]?.role || "user" };
}

// Simple per-user rate limit (per function instance): max `limit` calls per `windowMs`.
const hits = new Map();
export function rateLimited(key, limit = 30, windowMs = 10 * 60 * 1000) {
  const now = Date.now();
  const list = (hits.get(key) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  return list.length > limit;
}

// Standard guard: POST + signed in (+ super_admin when required) + rate limit + JSON body.
export async function guard(req, { superAdmin = false, needAi = true, limit = 30 } = {}) {
  if (req.method !== "POST") return { error: json(405, { error: "Use POST." }) };
  const caller = await getCaller(req);
  if (!caller) return { error: json(401, { error: "Please sign in again.", code: "auth" }) };
  if (superAdmin && caller.role !== "super_admin") return { error: json(403, { error: "Only the super admin can use the Agents page.", code: "role" }) };
  if (needAi && !process.env.GROQ_API_KEY) return { error: json(503, { error: "AI isn't set up yet: add GROQ_API_KEY in Netlify → Environment variables, then redeploy.", code: "no_key" }) };
  if (rateLimited(`${caller.id}:${new URL(req.url).pathname}`, limit)) return { error: json(429, { error: "Too many requests. Wait a few minutes." }) };
  let body;
  try { body = await req.json(); } catch { return { error: json(400, { error: "Invalid JSON." }) }; }
  return { caller, body };
}
