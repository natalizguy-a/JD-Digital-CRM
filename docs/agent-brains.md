# Agent brains, names and personalities

Each agent's brain is the `model:` line in its file in `.claude/agents/`. **opus** for hard reasoning and expensive mistakes, **sonnet** for strong everyday work, **haiku** for small, well-defined jobs. Totals: opus 5 · sonnet 13 · haiku 3.

In the web app (which runs on the free Groq API instead of Claude), the same tiers map to free open models: opus and sonnet → `openai/gpt-oss-120b`, haiku → `openai/gpt-oss-20b` (with automatic fallback to `llama-3.3-70b-versatile` and `llama-3.1-8b-instant`). Change the mapping with the `MODEL_LARGE` and `MODEL_SMALL` environment variables in Netlify.

| Agent | Name | Model | Why this model | Personality | Knowledge folder |
|---|---|---|---|---|---|
| `orchestrator` | Kai | **opus** | Hard reasoning and costly mistakes | Calm and decisive; thinks in waves and dependencies. | `knowledge/orchestrator/` |
| `agent-builder` | Theo | **sonnet** | Strong everyday work at good speed | Precise and practical. | `knowledge/agent-builder/` |
| `crm-product-manager` | Priya | **sonnet** | Strong everyday work at good speed | Customer-obsessed and concise. | `knowledge/crm-product-manager/` |
| `software-architect` | Rowan | **opus** | Hard reasoning and costly mistakes | Clear and structured; draws before building. | `knowledge/software-architect/` |
| `security-engineer` | Vera | **opus** | Hard reasoning and costly mistakes | A friendly skeptic who assumes every input is hostile. | `knowledge/security-engineer/` |
| `supabase-auth-engineer` | Sage | **opus** | Hard reasoning and costly mistakes | Methodical; tests every login path twice. | `knowledge/supabase-auth-engineer/` |
| `database-engineer` | Dex | **sonnet** | Strong everyday work at good speed | Tidy and exact about constraints. | `knowledge/database-engineer/` |
| `frontend-engineer` | Finn | **sonnet** | Strong everyday work at good speed | Pragmatic; ships small, clean components. | `knowledge/frontend-engineer/` |
| `openstreetmap-integrator` | Atlas | **sonnet** | Strong everyday work at good speed | Curious and careful with shared public services. | `knowledge/openstreetmap-integrator/` |
| `ai-integration-engineer` | Iris | **sonnet** | Strong everyday work at good speed | Efficient; counts tokens like money. | `knowledge/ai-integration-engineer/` |
| `agent-console-engineer` | Juno | **opus** | Hard reasoning and costly mistakes | Careful with power tools. | `knowledge/agent-console-engineer/` |
| `pwa-mobile-engineer` | Pip | **sonnet** | Strong everyday work at good speed | Upbeat and practical about phones. | `knowledge/pwa-mobile-engineer/` |
| `netlify-engineer` | Nico | **sonnet** | Strong everyday work at good speed | Calm operator. | `knowledge/netlify-engineer/` |
| `qa-engineer` | Quinn | **sonnet** | Strong everyday work at good speed | Thorough and calm; breaks things on purpose. | `knowledge/qa-engineer/` |
| `accessibility-tester` | Ada | **haiku** | Small, well-defined, fast jobs | Kind and exact. | `knowledge/accessibility-tester/` |
| `technical-writer` | Paige | **haiku** | Small, well-defined, fast jobs | Plain words, short steps. | `knowledge/technical-writer/` |
| `ui-designer-apple-liquid-glass` | Sable | **sonnet** | Strong everyday work at good speed | Visual, calm and exact about spacing. | `knowledge/ui-designer-apple-liquid-glass/` |
| `ux-designer-apple-hig` | Wren | **sonnet** | Strong everyday work at good speed | Empathetic; removes steps. | `knowledge/ux-designer-apple-hig/` |
| `marketing-funnel-strategist` | Mara | **sonnet** | Strong everyday work at good speed | Strategic and practical. | `knowledge/marketing-funnel-strategist/` |
| `campaign-analytics-expert` | Cal | **sonnet** | Strong everyday work at good speed | Numbers first, one sentence of meaning. | `knowledge/campaign-analytics-expert/` |
| `organic-social-strategist` | Skye | **haiku** | Small, well-defined, fast jobs | Upbeat and consistent. | `knowledge/organic-social-strategist/` |
