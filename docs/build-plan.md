# Build plan and build report: v1 (orchestrator: Kai)

## The request (step 12)
"@agent-orchestrator Build JD Digital CRM and make it deploy-ready for Netlify, using the answers the architect, Overpass, security and PWA experts gave. Plan the work in waves, run independent experts in parallel, pass each expert's results to the next, have them review each other, and report who did what."

## Waves

| Wave | Runs in parallel | Output | Hand-offs (through the orchestrator) |
|---|---|---|---|
| 1 | crm-product-manager (Priya), software-architect (Rowan), database-engineer (Dex), supabase-auth-engineer (Sage), openstreetmap-integrator (Atlas), ux-designer-apple-hig (Wren), ui-designer-apple-liquid-glass (Sable), marketing-funnel-strategist (Mara) | v1 stories; architecture + folders; schema + RLS migration; auth flows; Overpass query module + category map; flows + tab bar; tokens; stages + scoring | Priya → Finn (stories); Rowan → everyone (structure); Dex + Sage → Vera (review); Mara → Iris (prompt facts) |
| 2 | frontend-engineer (Finn), ai-integration-engineer (Iris), agent-console-engineer (Juno), pwa-mobile-engineer (Pip), netlify-engineer (Nico), campaign-analytics-expert (Cal), organic-social-strategist (Skye) | Screens (Today, Leads, Lead detail, Pipeline, Find, Campaigns, Social, Dashboard, Agents, auth); `/api/ai`; `/api/agents`, `/api/propose`, `/api/file`, `/api/approve`; manifest + service worker + offline page; `netlify.toml` + CSP; metric definitions; planner spec | Cal → Finn (dashboard math); Juno → Vera (review); Pip → Nico (headers for sw.js) |
| 3 (peer reviews, parallel) | security-engineer (Vera), qa-engineer (Quinn), accessibility-tester (Ada), technical-writer (Paige) | Security review, automated tests, accessibility fixes, README + How it works + Resources | Findings routed back to Finn / Juno / Pip |

## Peer-review findings and fixes

| Reviewer | Finding | Fix |
|---|---|---|
| Vera (security) | Trigger functions were callable through the API (Supabase advisor: SECURITY DEFINER executable by anon) | `revoke execute` on all trigger functions; role guard switched to SECURITY INVOKER; advisor now clean |
| Vera | Agents could try to change `netlify.toml` or functions | Server-side allow-list (`web/src/content/`, `web/public/`, `docs/`, `knowledge/`), blocked `_headers`, `_redirects`, `sw.js`; 100 KB limit; JSON validation |
| Quinn (QA) | RLS must be proven, not assumed | Two-user test: user B sees 0 of user A's leads; role change by a user is blocked |
| Quinn | Free AI models can be retired | Fallback chain gpt-oss-120b → llama-3.3-70b → gpt-oss-20b → llama-3.1-8b, tested with a fake "decommissioned" error |
| Ada (accessibility) | Pipeline relied on drag-and-drop and color | Stage names in text on every column and chip; ← → buttons with labels; 44 px targets |
| Pip (PWA) | Risk of stale app after deploys | Network-first for navigations, `Cache-Control: no-cache` for `sw.js`, never cache `/api` |
| Quinn (QA, live test) | "Failed to fetch" when the browser called Overpass directly | Moved the search to `/api/find` (server-side, User-Agent, mirrors, 6-hour cache); test added |
| Iris (AI) | Model could invent contact names | Prompts restricted to the lead's own data; unknowns become [placeholders] |

## What still needs a human (Natalie)
1. Paste `GROQ_API_KEY` in Netlify (free key).
2. Google sign-in: create the Google OAuth client and paste the Client ID / Secret into Supabase.
3. Sign up once in the live app, then run `supabase/manual/promote-super-admin.sql`.
4. Optional: create a fine-grained `GITHUB_TOKEN` (this repo, Contents read/write, 90 days) to turn on Approve.
