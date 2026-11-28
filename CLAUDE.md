# JD Digital CRM: how this software team works

This repo contains **JD Digital CRM** (a React PWA on Netlify with Supabase login and database) and the **21-agent software team** that built it in Claude Code.

## The team
- `.claude/agents/` (21 agents; roster in `docs/expert-roster.md`), `.claude/skills/` (26 shared skills), `knowledge/<agent>/` (sourced notes and examples), `docs/agent-brains.md` (models and personalities).
- Talk to **`@agent-orchestrator` (Elijah)**. He plans work in **waves** and **runs independent experts in parallel**: every expert whose inputs are ready starts at the same time. He waits only when one expert needs another's output, passes results between experts, and has them **review each other** (security, QA, accessibility) before accepting work.
- **Agents hand work to each other through the orchestrator** (`HANDOFF → <agent>: …`); they never call each other directly.
- **`agent-builder` (Nathan)** is the meta agent that adds or improves agents and skills.

## Rules
- Read `docs/` first (start at `docs/README.md`). Security rules: `docs/07-security.md`.
- No secrets in code or chat. Browser: Supabase URL + publishable key only. `GROQ_API_KEY` and `GITHUB_TOKEN` live only in Netlify.
- RLS on every table; privileged functions check `super_admin` on the server.
- Run `cd web && npm test` before pushing. Push to `main`; Netlify deploys automatically.

## Map
`web/src/` (React app) · `web/netlify/functions/` (ai, agents, propose, file, approve, status) · `web/netlify/lib/` (auth, groq, github, generated team prompts) · `web/scripts/` (team build, tests) · `supabase/migrations/` · `supabase/manual/promote-super-admin.sql`.
