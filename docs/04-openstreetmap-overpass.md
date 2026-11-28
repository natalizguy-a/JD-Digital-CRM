# 04 · Finding local businesses: OpenStreetMap Overpass API (free, no key)

## Why Overpass
It is a read-only API over OpenStreetMap data, free, with no key or sign-up. The app runs the query in a Netlify Function (`/api/find`), which identifies the app with a User-Agent, tries public mirrors if the main server is busy, and caches each town + category for 6 hours (QA found that browsers could not always reach the server directly). Good coverage of shops, clinics, schools, kindergartens, community centres and offices with names, addresses, websites and phone numbers when mappers added them.

## Endpoint and query
`POST https://overpass-api.de/api/interpreter` with `data=<Overpass QL>`.

```
[out:json][timeout:12];
( nwr["amenity"="school"](42.352,-71.161,42.404,-71.064); nwr["amenity"="kindergarten"](42.352,-71.161,42.404,-71.064); );
out center tags 60;
```
- `out center` gives a point for ways / relations; `tags` returns name, `addr:*`, `website`, `phone`, `contact:*`.

Each town uses a bounding box (south, west, north, east): much faster than an area-by-name query, which timed out on Netlify's 30-second function limit in live testing. All mirrors are asked in parallel and the first good answer wins.

## Category map used by the app
| App category | OSM tags | CRM segment |
|---|---|---|
| Schools & private schools | `amenity=school` | private-school |
| Childcare / after-care | `amenity=kindergarten`, `amenity=childcare` | after-care |
| Camps & youth programs | `leisure=summer_camp`, `amenity=community_centre` | camp |
| Clinics & health practices | `amenity=clinic`, `amenity=dentist`, `healthcare=*` | local-business |
| Fitness & studios | `leisure=fitness_centre`, `leisure=sports_centre` | local-business |
| Restaurants & cafés | `amenity=restaurant`, `amenity=cafe` | local-business |
| Offices & startups | `office=company`, `office=it` | startup-tech |

## Usage policy (fair use)
- The public instance asks users to stay under roughly **10,000 queries and 1 GB per day**, and **regular, built-in use should be about 100 times lower (≈100 queries, 10 MB per day)**; limits count for the whole app, not per user. Identify the app with a User-Agent or Referer.
- **App rules:** one search at a time, max 60 results, results saved as leads (de-duplicated by OSM id) so searches are not repeated, and a friendly message on HTTP 429.
- Attribution: "Data © OpenStreetMap contributors, ODbL".

## Sources
- Overpass API wiki (endpoint, usage policy): https://wiki.openstreetmap.org/wiki/Overpass_API
- Overpass API User's Manual (commons): https://dev.overpass-api.de/overpass-doc/en/preface/commons.html
- OSM copyright and attribution: https://www.openstreetmap.org/copyright
- Read 2026-11-27.
