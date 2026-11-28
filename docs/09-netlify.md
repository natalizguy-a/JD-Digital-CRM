# 09 · Netlify

- **Build:** `netlify.toml`: base `web`, command `npm run build`, publish `dist`, functions `netlify/functions`, Node 22.
- **Functions:** modern format (`export default async (req) => Response`, `export const config = { path }`). Streaming responses have a **60-second** execution limit; background functions run up to 15 minutes but can't stream.
- **Environment variables** (Site configuration → Environment variables):

| Variable | Required | Secret | Purpose |
|---|---|---|---|
| `GROQ_API_KEY` | for AI | yes | Free Groq key (console.groq.com) |
| `GITHUB_TOKEN` | for Approve | yes | Fine-grained token: this repo, Contents read/write |
| `GITHUB_REPO` | no | no | Defaults to `natalizguy-a/JD-Digital-CRM` |
| `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` | no | no | Default to the values in `web/src/config.js` |
| `MODEL_LARGE`, `MODEL_SMALL` | no | no | Groq model overrides |

- **Deploy previews:** turn off (Site configuration → Build & deploy → Deploy Previews) so preview URLs don't need extra Supabase redirect entries.
- **Free plan:** enough for one user; watch the usage page.

## Groq models (free tier)
Default large `openai/gpt-oss-120b`, small `openai/gpt-oss-20b`, fallbacks `llama-3.3-70b-versatile` and `llama-3.1-8b-instant`. Free-tier limits are per minute and per day (for example 30 requests/minute), so prompts are kept compact and answers stream.

## Sources
- Netlify Functions API: https://docs.netlify.com/functions/api/
- Netlify background functions: https://docs.netlify.com/build/functions/background-functions/
- Groq docs (OpenAI-compatible endpoint, models, rate limits): https://console.groq.com/docs
- Read 2026-11-27.
