drop policy if exists "Members manage their own blocks" on public.network_member_blocks;
create policy "Members manage their own blocks"
on public.network_member_blocks for all to authenticated
using (blocker_id = (select auth.uid()))
with check (blocker_id = (select auth.uid()) and blocker_id <> blocked_user_id);

drop policy if exists "Members can detect blocks affecting them" on public.network_member_blocks;
create policy "Members can detect blocks affecting them"
on public.network_member_blocks for select to authenticated
using (blocker_id = (select auth.uid()) or blocked_user_id = (select auth.uid()));
