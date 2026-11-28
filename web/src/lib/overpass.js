// "Find businesses" client: the query is built in osm-query.js and run by the /api/find Netlify Function.
import { callApi } from "./supabase.js";
export { CATEGORIES, TOWNS, buildQuery } from "./osm-query.js";

// The search runs in a Netlify Function (/api/find): it identifies the app, tries mirrors and caches results.
let busy = false;
export async function findBusinesses(town, catKey) {
  if (busy) throw new Error("A search is already running.");
  busy = true;
  try {
    // OpenStreetMap is a free public service and is sometimes slow: try up to 3 times before showing an error.
    let last;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const { results } = await callApi("/api/find", { town, category: catKey });
        return results;
      } catch (e) {
        last = e;
        const retryable = e instanceof TypeError || /busy|failed|502|504/i.test(e.message);
        if (!retryable) throw e;
        await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      }
    }
    throw new Error("OpenStreetMap is slow right now. Wait a minute and press Search again. (" + (last?.message || "network") + ")");
  } finally {
    busy = false;
  }
}
