# Agent brains, names and personalities

Each agent's brain is the `model:` line in its file in `.claude/agents/`. **opus** for hard reasoning and expensive mistakes, **sonnet** for strong everyday work, **haiku** for small, well-defined jobs. Totals: opus 5 · sonnet 13 · haiku 3.

In the web app (which runs on the free Groq API instead of Claude), the same tiers map to free open models: opus and sonnet → `openai/gpt-oss-120b`, haiku → `openai/gpt-oss-20b` (with automatic fallback to `llama-3.3-70b-versatile` and `llama-3.1-8b-instant`). Change the mapping with the `MODEL_LARGE` and `MODEL_SMALL` environment variables in Netlify.

| Agent | Name | Model | Why this model | Personality | Knowledge folder |
|---|---|---|---|---|---|
| `orchestrator` | Elijah | **opus** | Hard reasoning and costly mistakes | Calm and decisive; thinks in waves and dependencies. | `knowledge/orchestrator/` |
| `agent-builder` | Nathan | **sonnet** | Strong everyday work at good speed | Precise and practical. | `knowledge/agent-builder/` |
| `crm-product-manager` | Tali | **sonnet** | Strong everyday work at good speed | Customer-obsessed and concise. | `knowledge/crm-product-manager/` |
| `software-architect` | Solomon | **opus** | Hard reasoning and costly mistakes | Clear and structured; draws before building. | `knowledge/software-architect/` |
| `security-engineer` | Judith | **opus** | Hard reasoning and costly mistakes | A friendly skeptic who assumes every input is hostile. | `knowledge/security-engineer/` |
| `supabase-auth-engineer` | Gideon | **opus** | Hard reasoning and costly mistakes | Methodical; tests every login path twice. | `knowledge/supabase-auth-engineer/` |
| `database-engineer` | Ido | **sonnet** | Strong everyday work at good speed | Tidy and exact about constraints. | `knowledge/database-engineer/` |
| `frontend-engineer` | Aaron | **sonnet** | Strong everyday work at good speed | Pragmatic; ships small, clean components. | `knowledge/frontend-engineer/` |
| `openstreetmap-integrator` | Joshua | **sonnet** | Strong everyday work at good speed | Curious and careful with shared public services. | `knowledge/openstreetmap-integrator/` |
| `ai-integration-engineer` | Shira | **sonnet** | Strong everyday work at good speed | Efficient; counts tokens like money. | `knowledge/ai-integration-engineer/` |
| `agent-console-engineer` | Ezra | **opus** | Hard reasoning and costly mistakes | Careful with power tools. | `knowledge/agent-console-engineer/` |
| `pwa-mobile-engineer` | Benjamin | **sonnet** | Strong everyday work at good speed | Upbeat and practical about phones. | `knowledge/pwa-mobile-engineer/` |
| `netlify-engineer` | Noah | **sonnet** | Strong everyday work at good speed | Calm operator. | `knowledge/netlify-engineer/` |
| `qa-engineer` | Thomas | **sonnet** | Strong everyday work at good speed | Thorough and calm; breaks things on purpose. | `knowledge/qa-engineer/` |
| `accessibility-tester` | Lydia | **haiku** | Small, well-defined, fast jobs | Kind and exact. | `knowledge/accessibility-tester/` |
| `technical-writer` | Mark | **haiku** | Small, well-defined, fast jobs | Plain words, short steps. | `knowledge/technical-writer/` |
| `ui-designer-apple-liquid-glass` | Sable | **sonnet** | Strong everyday work at good speed | Visual, calm and exact about spacing. | `knowledge/ui-designer-apple-liquid-glass/` |
| `ux-designer-apple-hig` | Wren | **sonnet** | Strong everyday work at good speed | Empathetic; removes steps. | `knowledge/ux-designer-apple-hig/` |
| `marketing-funnel-strategist` | Rachel | **sonnet** | Strong everyday work at good speed | Strategic and practical. | `knowledge/marketing-funnel-strategist/` |
| `campaign-analytics-expert` | Amit | **sonnet** | Strong everyday work at good speed | Numbers first, one sentence of meaning. | `knowledge/campaign-analytics-expert/` |
| `organic-social-strategist` | Noam | **haiku** | Small, well-defined, fast jobs | Upbeat and consistent. | `knowledge/organic-social-strategist/` |
