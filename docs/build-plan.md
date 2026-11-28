# Build plan and build report: v1 (orchestrator: Elijah)

## The request (step 12)
"@agent-orchestrator Build JD Digital CRM and make it deploy-ready for Netlify, using the answers the architect, Overpass, security and PWA experts gave. Plan the work in waves, run independent experts in parallel, pass each expert's results to the next, have them review each other, and report who did what."

## Waves

| Wave | Runs in parallel | Output | Hand-offs (through the orchestrator) |
|---|---|---|---|
| 1 | crm-product-manager (Tali), software-architect (Solomon), database-engineer (Ido), supabase-auth-engineer (Gideon), openstreetmap-integrator (Joshua), ux-designer-apple-hig (Wren), ui-designer-apple-liquid-glass (Sable), marketing-funnel-strategist (Rachel) | v1 stories; architecture + folders; schema + RLS migration; auth flows; Overpass query module + category map; flows + tab bar; tokens; stages + scoring | Tali → Aaron (stories); Solomon → everyone (structure); Ido + Gideon → Judith (review); Rachel → Shira (prompt facts) |
| 2 | frontend-engineer (Aaron), ai-integration-engineer (Shira), agent-console-engineer (Ezra), pwa-mobile-engineer (Benjamin), netlify-engineer (Noah), campaign-analytics-expert (Amit), organic-social-strategist (Noam) | Screens (Today, Leads, Lead detail, Pipeline, Find, Campaigns, Social, Dashboard, Agents, auth); `/api/ai`; `/api/agents`, `/api/propose`, `/api/file`, `/api/approve`; manifest + service worker + offline page; `netlify.toml` + CSP; metric definitions; planner spec | Amit → Aaron (dashboard math); Ezra → Judith (review); Benjamin → Noah (headers for sw.js) |
| 3 (peer reviews, parallel) | security-engineer (Judith), qa-engineer (Thomas), accessibility-tester (Lydia), technical-writer (Mark) | Security review, automated tests, accessibility fixes, README + How it works + Resources | Findings routed back to Aaron / Ezra / Benjamin |

## Peer-review findings and fixes

| Reviewer | Finding | Fix |
|---|---|---|
| Judith (security) | Trigger functions were callable through the API (Supabase advisor: SECURITY DEFINER executable by anon) | `revoke execute` on all trigger functions; role guard switched to SECURITY INVOKER; advisor now clean |
| Judith | Agents could try to change `netlify.toml` or functions | Server-side allow-list (`web/src/content/`, `web/public/`, `docs/`, `knowledge/`), blocked `_headers`, `_redirects`, `sw.js`; 100 KB limit; JSON validation |
| Thomas (QA) | RLS must be proven, not assumed | Two-user test: user B sees 0 of user A's leads; role change by a user is blocked |
| Thomas | Free AI models can be retired | Fallback chain gpt-oss-120b → llama-3.3-70b → gpt-oss-20b → llama-3.1-8b, tested with a fake "decommissioned" error |
| Lydia (accessibility) | Pipeline relied on drag-and-drop and color | Stage names in text on every column and chip; ← → buttons with labels; 44 px targets |
| Benjamin (PWA) | Risk of stale app after deploys | Network-first for navigations, `Cache-Control: no-cache` for `sw.js`, never cache `/api` |
| Thomas (QA, live test) | "Failed to fetch" when the browser called Overpass directly | Moved the search to `/api/find` (server-side, User-Agent, mirrors, 6-hour cache); test added |
| Shira (AI) | Model could invent contact names | Prompts restricted to the lead's own data; unknowns become [placeholders] |

## What still needs a human (Natalie)
1. Paste `GROQ_API_KEY` in Netlify (free key).
2. Google sign-in: create the Google OAuth client and paste the Client ID / Secret into Supabase.
3. Sign up once in the live app, then run `supabase/manual/promote-super-admin.sql`.
4. Optional: create a fine-grained `GITHUB_TOKEN` (this repo, Contents read/write, 90 days) to turn on Approve.
