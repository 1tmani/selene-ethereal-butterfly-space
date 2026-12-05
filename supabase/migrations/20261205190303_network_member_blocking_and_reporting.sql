create table if not exists public.network_member_blocks (
  id uuid primary key default gen_random_uuid(),
  blocker_id uuid not null references auth.users(id) on delete cascade,
  blocked_user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint network_member_blocks_no_self check (blocker_id <> blocked_user_id),
  constraint network_member_blocks_unique_pair unique (blocker_id, blocked_user_id)
);
create index if not exists network_member_blocks_blocked_idx on public.network_member_blocks(blocked_user_id, blocker_id);

create table if not exists public.network_member_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  reported_user_id uuid not null references auth.users(id) on delete cascade,
  conversation_id uuid not null references public.network_conversations(id) on delete cascade,
  message_id uuid references public.network_messages(id) on delete set null,
  reason text not null check (reason in ('spam','harassment','scam_or_fraud','impersonation','inappropriate_content','other')),
  details text not null default '' check (char_length(details) <= 1000),
  status text not null default 'open' check (status in ('open','reviewing','resolved','dismissed')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint network_member_reports_not_self check (reporter_id <> reported_user_id)
);
create index if not exists network_member_reports_status_created_idx on public.network_member_reports(status, created_at desc);

alter table public.network_member_blocks enable row level security;
alter table public.network_member_reports enable row level security;

drop policy if exists "Members manage their own blocks" on public.network_member_blocks;
create policy "Members manage their own blocks"
on public.network_member_blocks for all to authenticated
using (blocker_id = (select auth.uid()))
with check (
  blocker_id = (select auth.uid())
  and blocker_id <> blocked_user_id
  and exists (select 1 from auth.users u where u.id = blocked_user_id and u.deleted_at is null)
);

drop policy if exists "Members submit reports about conversation participants" on public.network_member_reports;
create policy "Members submit reports about conversation participants"
on public.network_member_reports for insert to authenticated
with check (
  reporter_id = (select auth.uid())
  and reporter_id <> reported_user_id
  and exists (
    select 1 from public.network_conversations c
    where c.id = conversation_id
      and (c.participant_one = (select auth.uid()) or c.participant_two = (select auth.uid()))
      and (c.participant_one = reported_user_id or c.participant_two = reported_user_id)
  )
  and (
    message_id is null or exists (
      select 1 from public.network_messages m
      where m.id = message_id and m.conversation_id = network_member_reports.conversation_id
    )
  )
);

drop policy if exists "Reporters can view their own reports" on public.network_member_reports;
create policy "Reporters can view their own reports"
on public.network_member_reports for select to authenticated
using (reporter_id = (select auth.uid()));

drop policy if exists "Conversation members can send as themselves" on public.network_messages;
create policy "Conversation members can send as themselves"
on public.network_messages for insert to authenticated
with check (
  sender_id = (select auth.uid())
  and exists (
    select 1 from public.network_conversations c
    where c.id = network_messages.conversation_id
      and (c.participant_one = (select auth.uid()) or c.participant_two = (select auth.uid()))
      and not exists (
        select 1 from public.network_member_blocks b
        where (b.blocker_id = (select auth.uid()) and b.blocked_user_id =
          case when c.participant_one = (select auth.uid()) then c.participant_two else c.participant_one end)
           or (b.blocked_user_id = (select auth.uid()) and b.blocker_id =
          case when c.participant_one = (select auth.uid()) then c.participant_two else c.participant_one end)
      )
  )
);

create or replace function public.network_create_conversation(target_user_id uuid, first_message text)
returns uuid
language plpgsql
security definer
set search_path = 'public', 'auth'
as $function$
declare
  caller_id uuid := auth.uid();
  conversation_id uuid;
  first_id uuid;
  second_id uuid;
  clean_body text := btrim(coalesce(first_message, ''));
begin
  if caller_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;
  if target_user_id is null or target_user_id = caller_id then
    raise exception 'Choose another member' using errcode = '22023';
  end if;
  if char_length(clean_body) not between 1 and 4000 then
    raise exception 'Message must contain 1 to 4000 characters' using errcode = '22023';
  end if;
  if not exists (select 1 from auth.users u where u.id = target_user_id and u.deleted_at is null) then
    raise exception 'Member not found' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.network_member_blocks b
    where (b.blocker_id = caller_id and b.blocked_user_id = target_user_id)
       or (b.blocker_id = target_user_id and b.blocked_user_id = caller_id)
  ) then
    raise exception 'Messaging is unavailable for this member relationship' using errcode = '42501';
  end if;

  first_id := least(caller_id, target_user_id);
  second_id := greatest(caller_id, target_user_id);

  insert into public.network_conversations (participant_one, participant_two, created_by)
  values (first_id, second_id, caller_id)
  on conflict (participant_one, participant_two) do nothing;

  select c.id into conversation_id
  from public.network_conversations c
  where c.participant_one = first_id and c.participant_two = second_id;

  insert into public.network_messages (conversation_id, sender_id, body)
  values (conversation_id, caller_id, clean_body);

  update public.network_conversations
  set updated_at = now()
  where id = conversation_id;

  return conversation_id;
end;
$function$;

revoke all on function public.network_create_conversation(uuid, text) from public, anon;
grant execute on function public.network_create_conversation(uuid, text) to authenticated;
grant select, insert, delete on public.network_member_blocks to authenticated;
grant select, insert on public.network_member_reports to authenticated;
