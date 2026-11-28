# Supabase Auth notes

signUp / signInWithPassword / signOut / resetPasswordForEmail / updateUser; signInWithOAuth({ provider: 'google', options: { redirectTo } }). Site URL + redirect URLs in Authentication → URL Configuration. Google client: JS origins = site + localhost; redirect URI = Supabase callback. Only the publishable key in the browser.

Sources: https://supabase.com/docs/guides/auth ; https://supabase.com/docs/guides/auth/social-login/auth-google ; https://supabase.com/docs/guides/auth/redirect-urls (read 2026-11-27).
