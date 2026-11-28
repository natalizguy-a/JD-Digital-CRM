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
  const { body, error } = await guard(req, { needAi: false, limit: 30 });
  if (error) return error;
  let query;
  try { query = buildQuery(body.town, body.category); } catch (e) { return json(400, { error: e.message }); }
  const key = `${body.town}|${body.category}`;
  const hit = cache.get(key);
  if (hit && Date.now() - hit.t < TTL) return json(200, { results: hit.results, cached: true });
  let lastErr = "";
  for (const url of MIRRORS) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded", "user-agent": "JD-Digital-CRM/1.0 (https://jd-digital-crm.netlify.app)" },
        body: "data=" + encodeURIComponent(query),
        signal: AbortSignal.timeout(20000),
      });
      if (!res.ok) { lastErr = `${new URL(url).host} ${res.status}`; continue; }
      const data = await res.json();
      const seg = CATEGORIES[body.category].segment;
      const results = (data.elements || []).filter((e) => e.tags?.name).map((e) => osmToLead(e, body.town, seg));
      cache.set(key, { t: Date.now(), results });
      return json(200, { results });
    } catch (e) { lastErr = `${new URL(url).host}: ${e.message}`; }
  }
  return json(502, { error: `OpenStreetMap is busy right now. Try again in a minute. (${lastErr})` });
};

export const config = { path: "/api/find" };
