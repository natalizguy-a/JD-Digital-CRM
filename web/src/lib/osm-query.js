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
export const TOWNS = ["Cambridge", "Somerville", "Boston", "Brookline", "Newton", "Watertown", "Arlington", "Medford", "Belmont", "Waltham"];

export function buildQuery(town, catKey) {
  const cat = CATEGORIES[catKey];
  if (!cat || !TOWNS.includes(town)) throw new Error("Unknown town or category.");
  return `[out:json][timeout:25];area["name"="${town}"]["boundary"="administrative"]["admin_level"="8"]->.a;(${cat.q.map((x) => `${x}(area.a);`).join("")});out center tags 60;`;
}
