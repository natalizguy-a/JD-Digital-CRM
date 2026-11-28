# 06 · The Agents page (Agent Console)

## What it does
1. Lists every agent from `.claude/agents/` with its name, model, personality and knowledge folder (generated at build time).
2. The **super admin** chats with any agent. The Netlify Function builds the agent's system prompt from its agent file, skills and knowledge, and calls Groq.
3. **Propose a change:** the agent returns a JSON change plan `{ summary, files: [{ path, content }] }` limited to an **allow-list of paths** (`web/src/content/`, `web/public/`, `docs/`, `knowledge/`). The page shows the plan and a line-by-line **diff** against the current file from GitHub.
4. **Approve:** the function commits each file with the GitHub contents API (`PUT /repos/{owner}/{repo}/contents/{path}` with the current file's `sha`) to `main`. Netlify sees the push and redeploys.

## Security rules (from the security expert)
1. Every privileged function verifies the Supabase token and `role = 'super_admin'`.
2. `GITHUB_TOKEN` is a **fine-grained token** limited to this one repository, permission **Contents: Read and write**, 90-day expiry, stored only in Netlify.
3. Server-side path allow-list and max file size (100 KB); no `.github/`, `netlify.toml`, `netlify/functions/`, `supabase/` or `package.json` changes from the console.
4. Per-user rate limit; kill switch: delete `GITHUB_TOKEN` in Netlify to disable Approve instantly.
5. Without `GITHUB_TOKEN`, the page still chats and proposes, and shows "Approve disabled: add GITHUB_TOKEN".

## Time limits
Netlify streaming functions run up to 60 seconds; agent answers stream, and proposals are limited to small files so they finish in time.

## Sources
- GitHub REST, repository contents (create or update file contents; fine-grained token needs Contents write): https://docs.github.com/en/rest/repos/contents
- GitHub fine-grained personal access tokens: https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
- Netlify Functions API (streaming 60-second limit): https://docs.netlify.com/functions/api/
- Read 2026-11-27.
