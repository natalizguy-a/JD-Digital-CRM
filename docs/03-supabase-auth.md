# 03 · Supabase Auth: email, Google and one super admin

## Sign-in methods
- **Email + password:** `signUp`, `signInWithPassword`, `signOut`, `resetPasswordForEmail` (then `updateUser({ password })` on the recovery link).
- **Continue with Google:** `signInWithOAuth({ provider: 'google', options: { redirectTo: <site>/app } })`.

## Dashboard setup (once)
1. **Authentication → URL Configuration:** Site URL = the Netlify address; Redirect URLs = `https://<site>.netlify.app/**` and `http://localhost:5173/**`.
2. **Authentication → Sign In / Providers → Google:** copy the Callback URL (`https://<project-ref>.supabase.co/auth/v1/callback`).
3. **Google Cloud → Google Auth Platform:** create the app (External), then **Clients → Create client → Web application**: authorized JavaScript origins = the Netlify address and `http://localhost:5173`; authorized redirect URI = the Supabase Callback URL.
4. Back in Supabase, enable Google and paste the **Client ID** and **Client secret** (the owner pastes secrets; never in code or chat).
5. While the Google app is in Testing, add your Gmail under **Audience → Test users**.

## Roles
- `public.profiles` (id = `auth.users.id`, email, full_name, role default `user`).
- A trigger creates the profile at sign-up.
- RLS: users read only their own profile; a trigger blocks any change to `role` from the API.
- The owner becomes `super_admin` by running `supabase/manual/promote-super-admin.sql` in the SQL Editor.
- Netlify Functions verify the access token by calling `GET <SUPABASE_URL>/auth/v1/user` with the token, then read the user's own profile through PostgREST with the same token (RLS applies), and allow privileged actions only if `role = 'super_admin'`.

## Keys
Only the project URL and the **publishable key** (`sb_publishable_…`) are used in the browser and functions. The secret / service-role key is never used.

## Sources
- Supabase Auth overview: https://supabase.com/docs/guides/auth
- Login with Google: https://supabase.com/docs/guides/auth/social-login/auth-google
- Redirect URLs: https://supabase.com/docs/guides/auth/redirect-urls
- Row level security: https://supabase.com/docs/guides/database/postgres/row-level-security
- API keys (publishable vs secret): https://supabase.com/docs/guides/api/api-keys
- Read 2026-11-27.
