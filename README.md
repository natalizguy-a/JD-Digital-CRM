# JD Digital CRM, built by a 21-agent AI software team

**Course:** ISM 6427C Business Innovation with AI · FAU · Fall 2026 · End of Term Project: "Build Any App With Your Own AI Agent Team"

A CRM for **JD Digital Marketing** (Cambridge, MA): find local businesses for free (OpenStreetMap), score them, move them through a sales funnel, log calls and emails, get AI call scripts / first emails / proposal outlines, track client campaigns (cost per lead) and plan organic social posts. Installable on iPhone and Android (PWA). Login with **email + password** or **Continue with Google** (Supabase). An **Agents** page lets the super admin talk to the team that built the app and **approve changes that redeploy the live site**.

## Features
| Screen | What it does |
|---|---|
| Today | Follow-ups due, hot leads (score 7+) to call first |
| Leads | Add / edit / search / filter, CSV import and export |
| Lead detail | Decision-maker, need signal, score calculator, activity log with follow-up dates, AI sales assistant |
| Pipeline | New → Researched → Contacted → Conversation → Proposal → Won / Lost, with pipeline value |
| Find | Search camps, schools, childcare, clinics, studios, restaurants or offices by town (OpenStreetMap Overpass) and add them as leads |
| Campaigns | Budget, spend, leads, cost per lead, per client |
| Social | Organic post planner: idea → draft → scheduled → published |
| Dashboard | Funnel conversion, won value, weekly activity, campaign CPL |
| Agents | Super admin: chat with any of the 21 agents; propose a change → diff → Approve → GitHub commit → Netlify redeploy |

## The team
`.claude/agents/` (21) · `.claude/skills/` (26) · `knowledge/<agent>/` · `docs/expert-roster.md` · `docs/agent-brains.md` · `docs/agent-interviews.md` (step 10) · `docs/build-plan.md` (waves, parallel experts, peer reviews) · `CLAUDE.md`.

## Stack (all free tiers)
React + Vite PWA · Netlify (static + Functions) · Supabase Auth + Postgres with row level security · Groq API (free AI: gpt-oss-120b / 20b with Llama fallbacks) · OpenStreetMap Overpass API · GitHub contents API.

## Deploy and environment variables
Netlify → Import from GitHub → this repo (`netlify.toml` fills in the settings). Then **Site configuration → Environment variables**:

| Variable | Needed for | Where to get it |
|---|---|---|
| `GROQ_API_KEY` (secret) | AI tools + Agents chat | console.groq.com → API Keys (free) |
| `GITHUB_TOKEN` (secret, optional) | Approve button on the Agents page | github.com/settings/personal-access-tokens/new → fine-grained, only this repo, Contents: Read and write, 90 days |

Supabase URL and publishable key are public and already in `web/src/lib/supabase.js` (override with `SUPABASE_URL` / `SUPABASE_PUBLISHABLE_KEY`).

## Supabase setup (once)
1. Run `supabase/migrations/*.sql` (already applied to the project).
2. Authentication → URL Configuration: Site URL = the Netlify URL; Redirect URLs = `https://<site>.netlify.app/**`, `http://localhost:5173/**`.
3. Google: create a Web OAuth client in Google Cloud (origins: the Netlify URL; redirect: the Supabase callback URL), then paste the Client ID and Secret in Supabase → Sign In / Providers → Google.
4. Sign up in the app, then run `supabase/manual/promote-super-admin.sql` with your email.

## Develop and test
```bash
cd web && npm install
npm test          # build + logic tests + function tests (fake Supabase, Groq, GitHub)
npm run dev       # UI at http://localhost:5173 (functions need: npx netlify-cli dev)
```
