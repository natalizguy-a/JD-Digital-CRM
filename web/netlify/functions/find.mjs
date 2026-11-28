// POST /api/find { town, category }  (any signed-in user)
// Runs the OpenStreetMap Overpass query on the server (identifies the app, tries mirrors, caches results for 6 hours).
// Fair use: docs/04-openstreetmap-overpass.md
import { json } from "../lib/groq.mjs";
import { guard } from "../lib/auth.mjs";
import { buildQuery, CATEGORIES } from "../../src/lib/osm-query.js";
import { osmToLead } from "../../src/lib/core.js";

const MIRRORS = ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://maps.mail.ru/osm/tools/overpass/api/interpreter"];
const cache = new Map();
const TTL = 6 * 3600 * 1000;

export default async (req) => {
  const { body, error } = await guard(req, { needAi: false, limit: 90 });
  if (error) return error;
  let query;
  try { query = buildQuery(body.town, body.category); } catch (e) { return json(400, { error: e.message }); }
  const key = `${body.town}|${body.category}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < TTL) return json(200, { results: hit.results, cached: true });
  // Ask all mirrors at once and use the first good answer (each mirror gets 9 s so the function always answers in time).
  const ask = async (url) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "JD-Digital-CRM/1.0 (https://jd-digital-crm.netlify.app)" },
      body: "data=" + encodeURIComponent(query),
      signal: AbortSignal.timeout(9000),
    });
    if (!res.ok) throw new Error(`${new URL(url).host} ${res.status}`);
    const data = await res.json();
    if (data.remark && !data.elements?.length) throw new Error(`${new URL(url).host}: ${data.remark.slice(0, 80)}`);
    return data;
  };
  let lastErr = "";
  try {
    const data = await Promise.any(MIRRORS.map(ask));
    const seg = CATEGORIES[body.category].segment;
    const results = (data.elements || []).filter((e) => e.tags?.name).map((e) => osmToLead(e, body.town, seg));
    cache.set(key, { t: Date.now(), results });
    return json(200, { results });
  } catch (e) {
    lastErr = (e.errors || [e]).map((x) => x.message).join("; ");
  }
  return json(502, { error: `OpenStreetMap is busy right now. Try again in a minute. (${lastErr})` });
};

export const config = { path: "/api/find" };
