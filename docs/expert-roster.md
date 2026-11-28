# Expert roster: 21 agents

Every agent is a Claude Code project subagent in `.claude/agents/`, with its own knowledge folder in `knowledge/<agent>/`, a model (its brain) and a personality (see `agent-brains.md`). The **orchestrator** is the one agent you talk to; the **agent-builder** (meta agent) builds and improves the others.

| # | Agent | Title | Domain | One-line job | Extra skills (beyond the 4 common ones) |
|---|---|---|---|---|---|
| A01 | `orchestrator` | **Orchestrator: Engineering Lead** | Leadership | The one agent Natalie talks to. | expert-routing, peer-review |
| A02 | `agent-builder` | **Agent Builder (meta agent)** | Team building | Meta agent that builds, fixes and improves the other agents and skills, and keeps the roster and brains table in sync.. | agent-authoring, skill-authoring |
| A03 | `crm-product-manager` | **CRM Product Manager** | Product | Owns what the CRM does: user stories, acceptance criteria, scope of v1 vs later, and the morning workflow (Today → call → log → next step).. | user-stories |
| A04 | `software-architect` | **Software Architect** | Architecture | Designs the system: React PWA on Netlify, Supabase Auth + Postgres with RLS, Netlify Functions for AI and GitHub, Overpass from the browser. | architecture-decisions, secure-by-design |
| A05 | `security-engineer` | **Security Engineer** | Security | Owns security: secrets only in Netlify, RLS everywhere, role checks in functions, fine-grained GitHub token, path allow-list, rate limits, headers, kill switches.. | secure-by-design, rls-policies |
| A06 | `supabase-auth-engineer` | **Supabase Auth Engineer** | Backend | Owns authentication with Supabase: email/password, Continue with Google, password reset, sessions, the profiles table with a role, and the super-admin promotion script.. | supabase-auth, rls-policies |
| A07 | `database-engineer` | **Database Engineer (Postgres + RLS)** | Backend | Owns the CRM schema: leads, activities, campaigns, social_posts, profiles; constraints, indexes, RLS policies and migrations.. | rls-policies |
| A08 | `openstreetmap-integrator` | **OpenStreetMap / Overpass API Expert** | Integrations | Owns 'Find businesses': Overpass QL queries by category and town, result mapping to leads (name, address, website, phone), de-duplication, attribution and fair use.. | overpass-queries |
| A09 | `ai-integration-engineer` | **AI Integration Engineer (Groq)** | Integrations | Owns /api/ai: call scripts, first emails (CAN-SPAM-ready), proposal outlines and funnel coaching from lead data, on the free Groq API with model fallback and streaming.. | groq-api |
| A10 | `agent-console-engineer` | **Agent Console Engineer** | Integrations | Owns the Agents page backend: agent prompts built at build time, /api/agents (chat), /api/propose (JSON change plan) and /api/approve (GitHub contents API commit) for the super admin only.. | github-commits, secure-by-design |
| A11 | `frontend-engineer` | **Frontend Engineer (React)** | Frontend | Builds the React app: routing, Today, Leads, Pipeline, Lead detail, Find businesses, Campaigns, Social, Dashboard, Agents page, auth screens.. | react-patterns |
| A12 | `pwa-mobile-engineer` | **PWA / Mobile Engineer** | Frontend | Owns installability: manifest, icons, service worker (network-first for pages, never caching API or Supabase), iOS hints and offline notice.. | pwa-install |
| A13 | `netlify-engineer` | **Netlify Engineer** | DevOps | Owns netlify.toml, functions config, security headers, environment variables, deploy settings and the deploy checklist.. | netlify-deploy |
| A14 | `qa-engineer` | **QA Engineer** | Quality | Owns testing: function tests (auth, roles, allow-list, fallbacks), logic tests (scoring, funnel math, CSV), RLS tests with two users, and the release checklist.. | test-plan |
| A15 | `accessibility-tester` | **Accessibility Tester** | Quality | Checks every screen against WCAG 2.2 AA: contrast, labels, keyboard and focus, touch targets, errors, color-only meaning, reduced motion.. | accessibility-audit |
| A16 | `technical-writer` | **Technical Writer** | Quality | Owns README, docs/how-to-talk-to-your-experts.md, the How it works and Resources pages, and deploy / setup instructions.. | docs-writing |
| A17 | `ui-designer-apple-liquid-glass` | **UI Designer (Apple Liquid Glass style)** | Design | Designs the look: color, type and spacing tokens, glass surfaces with solid text backgrounds, cards, board, dark mode.. | hig-principles-review, accessibility-audit |
| A18 | `ux-designer-apple-hig` | **UX Designer (Apple HIG)** | Design | Designs navigation and flows: bottom tab bar on phones, Today first, one-tap call logging, clear empty and error states.. | hig-principles-review, accessibility-audit |
| A19 | `marketing-funnel-strategist` | **Marketing Funnel Strategist** | Marketing domain | Domain expert for the sales funnel: stages, lead scoring, who to contact, offers per segment, outreach sequence and follow-up cadence built into the CRM.. | funnel-design |
| A20 | `campaign-analytics-expert` | **Campaign Analytics Expert** | Marketing domain | Defines campaign tracking (budget, spend, leads, cost per lead, status) and funnel metrics (conversion per stage, won value), and the dashboard math.. | metrics-math |
| A21 | `organic-social-strategist` | **Organic Social Strategist** | Marketing domain | Designs the organic social planner: platforms, post statuses (idea → draft → scheduled → published), weekly cadence and topic ideas for JD and clients.. | social-planning |

## Shared skills and who uses them

Common to every agent: `research-pack-lookup`, `source-citation`, `recommendation-memo`, `assumptions-and-handoffs`.

| Skill | What it does | Used by |
|---|---|---|
| `research-pack-lookup` | Use the research pack in docs/ before answering. | all agents |
| `source-citation` | Cite sources with dates. | all agents |
| `engineering-memo` | Answer as a short engineering memo. | all agents |
| `assumptions-and-handoffs` | State assumptions and hand off through the orchestrator. | all agents |
| `expert-routing` | Plan waves and route work. | orchestrator |
| `peer-review` | Run peer reviews before accepting work. | orchestrator |
| `agent-authoring` | Write a subagent file. | agent-builder |
| `skill-authoring` | Write a skill. | agent-builder |
| `user-stories` | Write user stories. | crm-product-manager |
| `architecture-decisions` | Record architecture decisions. | software-architect |
| `secure-by-design` | Apply the security rules. | software-architect, security-engineer, agent-console-engineer |
| `rls-policies` | Write and test RLS policies. | security-engineer, supabase-auth-engineer, database-engineer |
| `supabase-auth` | Implement Supabase Auth. | supabase-auth-engineer |
| `react-patterns` | Build React screens. | frontend-engineer |
| `overpass-queries` | Write fair-use Overpass queries. | openstreetmap-integrator |
| `groq-api` | Call Groq efficiently. | ai-integration-engineer |
| `github-commits` | Commit files through the GitHub contents API. | agent-console-engineer |
| `pwa-install` | Make the app installable. | pwa-mobile-engineer |
| `netlify-deploy` | Configure and deploy on Netlify. | netlify-engineer |
| `test-plan` | Write and run tests. | qa-engineer |
| `accessibility-audit` | Audit accessibility. | accessibility-tester, ui-designer-apple-liquid-glass, ux-designer-apple-hig |
| `hig-principles-review` | Review against Apple HIG. | ui-designer-apple-liquid-glass, ux-designer-apple-hig |
| `docs-writing` | Write docs non-engineers can follow. | technical-writer |
| `funnel-design` | Design the sales funnel. | marketing-funnel-strategist |
| `metrics-math` | Compute marketing metrics correctly. | campaign-analytics-expert |
| `social-planning` | Plan organic social. | organic-social-strategist |
