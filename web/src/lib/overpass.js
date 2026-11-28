// "Find businesses" client: the query is built in osm-query.js and run by the /api/find Netlify Function.
import { callApi } from "./supabase.js";
export { CATEGORIES, TOWNS, buildQuery } from "./osm-query.js";

// The search runs in a Netlify Function (/api/find): it identifies the app, tries mirrors and caches results.
let busy = false;
export async function findBusinesses(town, catKey) {
  if (busy) throw new Error("A search is already running.");
  busy = true;
  try {
    const { results } = await callApi("/api/find", { town, category: catKey });
    return results;
  } finally {
    busy = false;
  }
}
