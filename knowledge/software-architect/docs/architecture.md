# Architecture summary

Browser (React, supabase-js with publishable key) → Supabase (Auth, Postgres, RLS owner-only). Browser → /api/* Netlify Functions with the user's access token → Groq (AI), GitHub (approve). Browser → Overpass (public, no key).
Risks: quota abuse (role checks + rate limits), free-tier limits (compact prompts, fallbacks, caching), data leaks (RLS + tests).

Source: docs/02-architecture.md.
