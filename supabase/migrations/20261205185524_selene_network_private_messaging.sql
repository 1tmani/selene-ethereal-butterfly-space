-- Selene Network private 1:1 messaging.
-- Apply through Supabase migration history; no public message access.

create table public.network_conversations (
  id uuid primary key default gen_random_uuid(),
  participant_one uuid not null references auth.users(id) on delete cascade,
  participant_two uuid not null references auth.users(id) on delete cascade,
  created_by uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint network_conversations_distinct_participants check (participant_one <> participant_two),
  constraint network_conversations_ordered_pair check (participant_one < participant_two),
  constraint network_conversations_unique_pair unique (participant_one, participant_two)
);
create table public.network_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.network_conversations(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  constraint network_messages_body_length check (char_length(btrim(body)) between 1 and 4000)
);
create index network_messages_conversation_created_idx on public.network_messages (conversation_id, created_at desc);
create index network_messages_unread_idx on public.network_messages (conversation_id, sender_id, read_at) where read_at is null;
alter table public.network_conversations enable row level security;
alter table public.network_messages enable row level security;

create policy "Conversation members can view their conversations"
on public.network_conversations for select to authenticated
using (auth.uid() = participant_one or auth.uid() = participant_two);
create policy "Conversation members can view messages"
on public.network_messages for select to authenticated
using (exists (select 1 from public.network_conversations c where c.id = conversation_id and (auth.uid() = c.participant_one or auth.uid() = c.participant_two)));
create policy "Conversation members can send as themselves"
on public.network_messages for insert to authenticated
with check (sender_id = auth.uid() and exists (select 1 from public.network_conversations c where c.id = conversation_id and (auth.uid() = c.participant_one or auth.uid() = c.participant_two)));

create or replace function public.network_create_conversation(target_user_id uuid, first_message text)
returns uuid language plpgsql security definer set search_path = public, auth
as $$
declare
  caller_id uuid := auth.uid();
  conversation_id uuid;
  first_id uuid;
  second_id uuid;
  clean_body text := btrim(coalesce(first_message, ''));
begin
  if caller_id is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  if target_user_id is null or target_user_id = caller_id then raise exception 'Choose another member' using errcode = '22023'; end if;
  if char_length(clean_body) not between 1 and 4000 then raise exception 'Message must contain 1 to 4000 characters' using errcode = '22023'; end if;
  if not exists (select 1 from auth.users u where u.id = target_user_id and u.deleted_at is null) then raise exception 'Member not found' using errcode = '22023'; end if;
  first_id := least(caller_id, target_user_id);
  second_id := greatest(caller_id, target_user_id);
  insert into public.network_conversations (participant_one, participant_two, created_by)
  values (first_id, second_id, caller_id)
  on conflict (participant_one, participant_two) do nothing;
  select c.id into conversation_id from public.network_conversations c
  where c.participant_one = first_id and c.participant_two = second_id;
  insert into public.network_messages (conversation_id, sender_id, body) values (conversation_id, caller_id, clean_body);
  update public.network_conversations set updated_at = now() where id = conversation_id;
  return conversation_id;
end;
$$;

create or replace function public.network_mark_conversation_read(target_conversation_id uuid)
returns integer language plpgsql security definer set search_path = public, auth
as $$
declare
  caller_id uuid := auth.uid();
  affected integer;
begin
  if caller_id is null then raise exception 'Authentication required' using errcode = '28000'; end if;
  if not exists (select 1 from public.network_conversations c where c.id = target_conversation_id and (c.participant_one = caller_id or c.participant_two = caller_id)) then
    raise exception 'Conversation not found' using errcode = '22023';
  end if;
  update public.network_messages set read_at = now()
  where conversation_id = target_conversation_id and sender_id <> caller_id and read_at is null;
  get diagnostics affected = row_count;
  return affected;
end;
$$;
revoke all on function public.network_create_conversation(uuid, text) from public, anon;
revoke all on function public.network_mark_conversation_read(uuid) from public, anon;
grant execute on function public.network_create_conversation(uuid, text) to authenticated;
grant execute on function public.network_mark_conversation_read(uuid) to authenticated;
grant select on public.network_conversations, public.network_messages to authenticated;
grant insert on public.network_messages to authenticated;
