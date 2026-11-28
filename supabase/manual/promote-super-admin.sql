-- Run in Supabase -> SQL Editor AFTER you have signed up in the live app once.
-- Step 1: find your account
select id, email, role, created_at from public.profiles order by created_at;

-- Step 2: promote yourself (change the email), then reload the Agents page
update public.profiles set role = 'super_admin' where email = 'YOUR-EMAIL@example.com';
