// "Find businesses": OpenStreetMap Overpass API (free, no key). Fair use: one search at a time, max 60 results,
// results saved as leads so the same search isn't repeated. docs/04-openstreetmap-overpass.md
import { osmToLead } from "./core.js";

export const CATEGORIES = {
  schools: { label: "Schools & private schools", segment: "private-school", q: ['nwr["amenity"="school"]'] },
  childcare: { label: "Childcare & after-care", segment: "after-care", q: ['nwr["amenity"="kindergarten"]', 'nwr["amenity"="childcare"]'] },
  camps: { label: "Camps & youth programs", segment: "camp", q: ['nwr["leisure"="summer_camp"]', 'nwr["amenity"="community_centre"]'] },
  health: { label: "Clinics & health practices", segment: "local-business", q: ['nwr["amenity"="clinic"]', 'nwr["amenity"="dentist"]', 'nwr["healthcare"="physiotherapist"]'] },
  fitness: { label: "Fitness & studios", segment: "local-business", q: ['nwr["leisure"="fitness_centre"]', 'nwr["leisure"="sports_centre"]', 'nwr["sport"="yoga"]'] },
  food: { label: "Restaurants & cafés", segment: "local-business", q: ['nwr["amenity"="restaurant"]', 'nwr["amenity"="cafe"]'] },
  offices: { label: "Offices & tech companies", segment: "startup-tech", q: ['nwr["office"="company"]', 'nwr["office"="it"]'] },
};
export const TOWNS = ["Cambridge", "Somerville", "Boston", "Brookline", "Newton", "Watertown", "Arlington", "Medford", "Belmont", "Waltham"];

export function buildQuery(town, catKey) {
  const cat = CATEGORIES[catKey];
  if (!cat || !TOWNS.includes(town)) throw new Error("Unknown town or category.");
  return `[out:json][timeout:25];area["name"="${town}"]["boundary"="administrative"]["admin_level"="8"]->.a;(${cat.q.map((x) => `${x}(area.a);`).join("")});out center tags 60;`;
}

let busy = false;
export async function findBusinesses(town, catKey) {
  if (busy) throw new Error("A search is already running.");
  busy = true;
  try {
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: "data=" + encodeURIComponent(buildQuery(town, catKey)),
    });
    if (res.status === 429 || res.status === 504) throw new Error("OpenStreetMap is busy right now. Try again in a minute.");
    if (!res.ok) throw new Error(`OpenStreetMap search failed (${res.status}).`);
    const data = await res.json();
    const seg = CATEGORIES[catKey].segment;
    return (data.elements || []).filter((e) => e.tags?.name).map((e) => osmToLead(e, town, seg));
  } finally {
    busy = false;
  }
}
