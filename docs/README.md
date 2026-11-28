# Research pack: JD Digital CRM

**The app in one sentence:** a mobile-friendly CRM (installable as a PWA) where Natalie, founder of JD Digital Marketing, finds local businesses and organizations in Cambridge and Greater Boston, qualifies them, tracks every lead through a sales funnel, logs calls and emails, gets AI-written call scripts and first messages, and tracks client campaigns and organic social posts, so she can start calling prospects tomorrow morning. It also has an **Agents page** where the super admin talks to the software team that built it, and approves changes that redeploy the live app.

| # | File | Topic |
|---|---|---|
| 01 | [01-use-case-and-funnel.md](01-use-case-and-funnel.md) | Who the CRM is for, the funnel stages, segments, decision-makers, daily workflow |
| 02 | [02-architecture.md](02-architecture.md) | Static React PWA on Netlify + Supabase (Auth + Postgres) + Netlify Functions (Groq AI, GitHub) |
| 03 | [03-supabase-auth.md](03-supabase-auth.md) | Email/password and Google login, profiles with a role, row level security, super admin |
| 04 | [04-openstreetmap-overpass.md](04-openstreetmap-overpass.md) | The free business-finder API (no key), query design and usage policy |
| 05 | [05-pwa.md](05-pwa.md) | What makes the app installable on iPhone and Android; offline shell |
| 06 | [06-agent-console.md](06-agent-console.md) | The Agents page: chat with agents, propose changes, Approve → GitHub commit → Netlify redeploy |
| 07 | [07-security.md](07-security.md) | Secrets, tokens, path allow-list, rate limits, RLS |
| 08 | [08-testing-and-accessibility.md](08-testing-and-accessibility.md) | Test plan and accessibility checks |
| 09 | [09-netlify.md](09-netlify.md) | Functions, limits, environment variables, headers |
| 10 | [10-sources.md](10-sources.md) | All sources with dates |
| — | [decision-log.md](decision-log.md) | Decisions and dates |
| — | [expert-roster.md](expert-roster.md) | The software team |
| — | [agent-brains.md](agent-brains.md) | Models, names and personalities |
| — | [agent-interviews.md](agent-interviews.md) | Step 10: the questions asked to the architect, API, security and PWA experts, and their answers |
| — | [build-plan.md](build-plan.md) | The orchestrator's waves and hand-offs for building v1 |
| — | [how-to-talk-to-your-experts.md](how-to-talk-to-your-experts.md) | Example prompts |
