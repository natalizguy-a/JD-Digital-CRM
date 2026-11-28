// "Find businesses": OpenStreetMap Overpass API (free, no key). Fair use: one search at a time, max 60 results,
// results saved as leads so the same search isn't repeated. docs/04-openstreetmap-overpass.md

export const CATEGORIES = {
  schools: { label: "Schools & private schools", segment: "private-school", q: ['nwr["amenity"="school"]'] },
  childcare: { label: "Childcare & after-care", segment: "after-care", q: ['nwr["amenity"="kindergarten"]', 'nwr["amenity"="childcare"]'] },
  camps: { label: "Camps & youth programs", segment: "camp", q: ['nwr["leisure"="summer_camp"]', 'nwr["amenity"="community_centre"]'] },
  health: { label: "Clinics & health practices", segment: "local-business", q: ['nwr["amenity"="clinic"]', 'nwr["amenity"="dentist"]', 'nwr["healthcare"="physiotherapist"]'] },
  fitness: { label: "Fitness & studios", segment: "local-business", q: ['nwr["leisure"="fitness_centre"]', 'nwr["leisure"="sports_centre"]', 'nwr["sport"="yoga"]'] },
  food: { label: "Restaurants & cafés", segment: "local-business", q: ['nwr["amenity"="restaurant"]', 'nwr["amenity"="cafe"]'] },
  offices: { label: "Offices & tech companies", segment: "startup-tech", q: ['nwr["office"="company"]', 'nwr["office"="it"]'] },
};
// Bounding boxes (south, west, north, east): a bbox query is much faster than a boundary-area query.
export const BBOX = {
  Cambridge: [42.352, -71.161, 42.404, -71.064],
  Somerville: [42.373, -71.135, 42.418, -71.072],
  Boston: [42.330, -71.120, 42.375, -71.040],
  Brookline: [42.294, -71.178, 42.353, -71.105],
  Newton: [42.283, -71.270, 42.368, -71.157],
  Watertown: [42.352, -71.207, 42.385, -71.157],
  Arlington: [42.395, -71.204, 42.437, -71.135],
  Medford: [42.396, -71.143, 42.448, -71.071],
  Belmont: [42.377, -71.201, 42.414, -71.155],
  Waltham: [42.351, -71.272, 42.418, -71.208],
};
export const TOWNS = Object.keys(BBOX);

export function buildQuery(town, catKey) {
  const cat = CATEGORIES[catKey];
  if (!cat || !BBOX[town]) throw new Error("Unknown town or category.");
  const bb = BBOX[town].join(",");
  return `[out:json][timeout:12];(${cat.q.map((x) => `${x}(${bb});`).join("")});out center tags 60;`;
}
