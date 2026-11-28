# Example RLS

create policy "own rows select" on public.leads for select to authenticated using ((select auth.uid()) = owner_id);
(The (select auth.uid()) form is evaluated once per query, which is faster.)
— Dex, Database
