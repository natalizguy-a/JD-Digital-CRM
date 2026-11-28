# 07 · Security

| # | Rule | Where |
|---|---|---|
| 1 | No secrets in the browser or the repo. Browser: Supabase URL + publishable key only | `web/src/config.js` |
| 2 | RLS on every table; `owner_id` defaults to `auth.uid()`; four policies (select / insert / update / delete) per table | `supabase/migrations/` |
| 3 | Users can't change their own role (trigger); profile created by trigger | migrations |
| 4 | Functions verify the Supabase access token on every request; privileged functions also require `super_admin` | `web/netlify/lib/auth.mjs` |
| 5 | `GROQ_API_KEY`, `GITHUB_TOKEN` only in Netlify environment variables ("contains secret values") | Netlify |
| 6 | Fine-grained GitHub token: one repo, Contents read/write, 90 days | GitHub settings |
| 7 | Commit path allow-list + 100 KB limit, enforced server-side | `approve.mjs` |
| 8 | Simple per-user rate limit (in memory per function instance) and input size limits | functions |
| 9 | Security headers: CSP limited to self, Supabase, Overpass and Google sign-in; no framing; nosniff | `netlify.toml` |
| 10 | Kill switches: remove `GROQ_API_KEY` (AI off) or `GITHUB_TOKEN` (Approve off); disable sign-ups in Supabase if needed | Netlify / Supabase |

**Manual steps only the owner can do:** create the Groq key; create the GitHub fine-grained token; paste the Google client secret into Supabase; promote herself to super admin.

## Sources
- OWASP Top 10: https://owasp.org/www-project-top-ten/
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- GitHub fine-grained tokens: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
- Read 2026-11-27.
