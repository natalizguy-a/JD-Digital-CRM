# 02 · Architecture

```
 Browser / installed PWA (React + Vite, static files on Netlify CDN)
   │  supabase-js (publishable key only)          │  fetch /api/* with the user's Supabase access token
   ▼                                               ▼
 Supabase (Auth + Postgres + RLS)            Netlify Functions (Node, streaming)
   - auth: email/password, Google OAuth        - /api/ai      → Groq API (GROQ_API_KEY)   [any signed-in user]
   - tables: profiles, leads, activities,      - /api/agents  → Groq API, agent prompts   [super_admin only]
     campaigns, social_posts (owner-only RLS)  - /api/propose → Groq API, JSON change plan [super_admin only]
                                               - /api/approve → GitHub contents API (GITHUB_TOKEN) [super_admin only]
 Browser → overpass-api.de (OpenStreetMap)         │
   - "Find businesses": free, no key               ▼
                                             GitHub commit on main → Netlify rebuild → live app updated
```

## Why this shape
- **Static front end + Supabase** means no servers to run, and the free tiers cover one user easily.
- **Row level security** (RLS) keeps every row private to its owner even though the browser talks to the database directly with the publishable key.
- **Netlify Functions** hold the only secrets (Groq key, GitHub token) and check the Supabase access token **and** the `super_admin` role on every privileged request.
- **Overpass** is called from a Netlify Function (`/api/find`) with mirror fallback and a 6-hour cache; results are saved as leads so the same search isn't repeated.
- **Free AI**: Groq's OpenAI-compatible API, with model fallbacks (see 09).

## Folders
`web/` (React app, functions, build scripts, tests) · `supabase/migrations/` (schema) · `supabase/manual/` (promote super admin) · `.claude/agents|skills` · `knowledge/` · `docs/`.

## Three biggest risks and mitigations
| Risk | Mitigation |
|---|---|
| Anyone who signs up could spend AI quota or change code | AI tools limited to signed-in users; Agents / propose / approve limited to `super_admin`; per-user rate limit in the function; path allow-list for commits |
| Free tiers have limits (Groq tokens per minute, Overpass fair use, Netlify function time) | Compact prompts, model fallback chain, streaming, Overpass results cached as leads, one search at a time |
| Data leaks between users | RLS on every table, `owner_id` default `auth.uid()`, tested with two users |

## Sources
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- Netlify Functions API (streaming 60-second limit): https://docs.netlify.com/functions/api/
- Groq OpenAI-compatible API: https://console.groq.com/docs
- Read 2026-11-27.
