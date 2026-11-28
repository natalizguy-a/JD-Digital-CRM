# Step 10: talking to the experts before building

These are the four interviews from the course guide, run in Claude Code with each agent's instructions and knowledge folder. The answers shaped the build plan. (Live follow-up conversations happen on the app's **Agents** page.)

---

## 1. Architect (Rowan): "How does it all fit?"

**Prompt:** `@agent-software-architect Read docs/ and docs/expert-roster.md. Draw the JD Digital CRM architecture as a simple text diagram, list the folders and files you would create, and name the three biggest risks with how you would reduce each one.`

**Answer (summary):**
```
Browser/PWA ──supabase-js──► Supabase Auth + Postgres (RLS)
     │                         ▲ token check
     └──/api/* + token──► Netlify Functions ──► Groq · GitHub ──► commit ► Netlify redeploy
     └──────────────────► Overpass (OpenStreetMap)
```
Folders: `web/src/pages`, `web/src/lib` (core logic, overpass, supabase), `web/src/content/copy.json` (texts agents may edit), `web/netlify/functions` (ai, agents, propose, file, approve, status), `web/netlify/lib` (auth, groq, github), `supabase/migrations`, `supabase/manual`.
Risks: (1) a normal user calling privileged functions → server-side `super_admin` check on every call; (2) free-tier limits → compact prompts, streaming, model fallback, Overpass results saved; (3) data leaks → RLS on every table plus a two-user test.
**Decision for Natalie:** keep all CRM screens behind login. ✔ Accepted.

## 2. API expert (Atlas): "Show me real data"

**Prompt:** `@agent-openstreetmap-integrator Show the exact Overpass query to find camps and youth programs in Cambridge, the fields we will use, and how each result becomes a lead.`

**Answer (summary):**
```
[out:json][timeout:25];
area["name"="Cambridge"]["boundary"="administrative"]["admin_level"="8"]->.a;
(nwr["leisure"="summer_camp"](area.a);nwr["amenity"="community_centre"](area.a););
out center tags 60;
```
Fields: `name`, `addr:housenumber` + `addr:street`, `addr:city`, `website` / `contact:website`, `phone` / `contact:phone`; `type/id` becomes `osm_id` (de-duplication). Fair use: regular app use should stay around 100 queries a day across all users, so one search at a time and results are saved as leads. Attribution: "© OpenStreetMap contributors".
**Gap found:** many places have no website or phone in OSM → the lead form asks Natalie to add the decision-maker from the organization's own site. ✔ Built.

## 3. Security expert (Vera): "Who can change my app?"

**Prompt:** `@agent-security-engineer The deployed app will let agents change our code from a chat page. How do we stop strangers from doing that or spending our AI quota? Give rules in order of importance and what each environment variable is for.`

**Answer (summary):**
1. Every privileged function verifies the Supabase token **and** `role = 'super_admin'` on the server.
2. Users can never change their own role (database trigger).
3. `GITHUB_TOKEN`: fine-grained, this repo only, Contents read/write, 90 days, stored only in Netlify.
4. Server-side path allow-list + size limit; diff shown before Approve.
5. Per-user rate limits; AI only for signed-in users.
6. Kill switches: delete `GROQ_API_KEY` or `GITHUB_TOKEN` in Netlify.

| Variable | Purpose | Secret |
|---|---|---|
| `GROQ_API_KEY` | AI answers (free tier) | yes |
| `GITHUB_TOKEN` | Approve → commit | yes |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | Public project values (defaults in code) | no |

## 4. Mobile expert (Pip): "Will it install on my phone?"

**Prompt:** `@agent-pwa-mobile-engineer What exactly makes JD Digital CRM installable on an iPhone and an Android phone? Give the checklist and the most common mistake.`

**Answer (summary):** Manifest (name, short_name, start_url `/app/today`, display standalone, theme color, icons 192 / 512 + maskable), HTTPS, service worker, `apple-touch-icon`. Android shows Install; iPhone needs Share → Add to Home Screen. **Most common mistake:** caching `index.html` forever so users never see new deploys → network-first for pages, `no-cache` header on `sw.js`.

---

**Decisions sent to the orchestrator in one message:** all screens behind login; Approve commits straight to `main`; stay on free plans; fine-grained token; Overpass results saved as leads.
