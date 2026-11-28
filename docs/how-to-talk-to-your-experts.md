# How to talk to your experts

**In Claude Code** (claude.ai/code → this repo → **New session**): type `@agent-` + the name. **In the live app:** sign in as the super admin → **Agents**.

## The orchestrator (Elijah)
```
@agent-orchestrator Add a "Won this month" card to the Dashboard and a weekly summary email draft. Plan it in waves, run experts in parallel, have security and QA review, and push to main.
```

## Examples for every expert
| Expert | Example prompt |
|---|---|
| `software-architect` (Solomon) | `@agent-software-architect Where should a calendar sync feature live, and what are the risks?` |
| `security-engineer` (Judith) | `@agent-security-engineer Review /api/approve and the allow-list. Anything a normal user could abuse?` |
| `supabase-auth-engineer` (Gideon) | `@agent-supabase-auth-engineer Walk me through setting up Continue with Google step by step.` |
| `database-engineer` (Ido) | `@agent-database-engineer Add a "tags" column to leads with RLS still correct.` |
| `frontend-engineer` (Aaron) | `@agent-frontend-engineer Add a filter for "next step overdue" on the Leads screen.` |
| `openstreetmap-integrator` (Joshua) | `@agent-openstreetmap-integrator Add "Tutoring & music schools" as a Find category.` |
| `ai-integration-engineer` (Shira) | `@agent-ai-integration-engineer Add a "follow-up email after a call" AI task.` |
| `agent-console-engineer` (Ezra) | `@agent-agent-console-engineer Show the commit link history on the Agents page.` |
| `pwa-mobile-engineer` (Benjamin) | `@agent-pwa-mobile-engineer Check installability on iPhone and Android.` |
| `netlify-engineer` (Noah) | `@agent-netlify-engineer List every environment variable and where to set it.` |
| `qa-engineer` (Thomas) | `@agent-qa-engineer Run the release checklist and tell me what fails.` |
| `accessibility-tester` (Lydia) | `@agent-accessibility-tester Audit the Pipeline screen on a phone.` |
| `technical-writer` (Mark) | `@agent-technical-writer Rewrite the README setup section for a non-engineer.` |
| `ui-designer-apple-liquid-glass` (Sable) | `@agent-ui-designer-apple-liquid-glass Make the Today screen feel calmer.` |
| `ux-designer-apple-hig` (Wren) | `@agent-ux-designer-apple-hig How many taps does it take to log a call? Make it fewer.` |
| `crm-product-manager` (Tali) | `@agent-crm-product-manager Write user stories for a referral-partner feature.` |
| `marketing-funnel-strategist` (Rachel) | `@agent-marketing-funnel-strategist What should move a lead from Conversation to Proposal?` |
| `campaign-analytics-expert` (Amit) | `@agent-campaign-analytics-expert Add ROAS to campaigns. What data do we need?` |
| `organic-social-strategist` (Noam) | `@agent-organic-social-strategist Plan 4 weeks of JD LinkedIn posts.` |
| `agent-builder` (Nathan) | `@agent-agent-builder Add an SEO expert agent with its own skill and knowledge folder.` |

## On the live Agents page (step 15 of the guide)
Pick an agent → **Propose a change**, for example:
```
Change the Today tip so it also says to log LinkedIn messages, and make the empty state mention summer camps in January.
```
Review the diff → **Approve** → the commit lands on `main` → Netlify redeploys in about a minute.
