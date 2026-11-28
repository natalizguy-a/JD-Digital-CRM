# 08 · Testing and accessibility

## Automated tests (`npm test` in web/)
- **Functions:** fake Groq, GitHub and Supabase servers. Checks: no token → 401; normal user → 403 on Agents / propose / approve; super admin → allowed; path allow-list rejects `netlify.toml` and `../`; commit sends the right `sha`; AI fallback on a retired model.
- **Logic:** lead scoring, funnel conversion math, cost per lead, Overpass result → lead mapping, CSV export escaping, diff.
- **Database:** RLS checked with two users (user B can't read user A's leads; user can't change role).

## Manual checks before release
Sign up with email · confirm email · log in · forgot password · Continue with Google · add / edit / move a lead · log a call · find businesses · AI call script · campaigns · social planner · install on phone · offline shell.

## Accessibility (WCAG 2.2 AA)
Text contrast 4.5:1 · every control has a label · keyboard navigation and visible focus · 44 px touch targets · forms announce errors · no information by color alone (stage names on the board) · `prefers-reduced-motion` respected.

## Sources
- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- Read 2026-11-27.
