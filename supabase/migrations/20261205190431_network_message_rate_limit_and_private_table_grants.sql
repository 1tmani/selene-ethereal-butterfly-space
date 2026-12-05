revoke all on table public.network_member_blocks from anon, public;
revoke all on table public.network_member_reports from anon, public;
grant select, insert, delete on table public.network_member_blocks to authenticated;
grant select, insert on table public.network_member_reports to authenticated;

create index if not exists network_messages_sender_created_idx
on public.network_messages(sender_id, created_at desc);

create or replace function public.network_enforce_message_cooldown()
returns trigger
language plpgsql
security invoker
set search_path = 'public'
as $function$
declare
  recent_message timestamptz;
begin
  if auth.uid() is null or new.sender_id <> auth.uid() then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(new.sender_id::text, 0));

  select m.created_at into recent_message
  from public.network_messages m
  where m.sender_id = new.sender_id
  order by m.created_at desc
  limit 1;

  if recent_message is not null and recent_message > now() - interval '3 seconds' then
    raise exception 'Please wait a few seconds before sending another message.' using errcode = 'P0001';
  end if;
  return new;
end;
$function$;

drop trigger if exists network_messages_cooldown on public.network_messages;
create trigger network_messages_cooldown
before insert on public.network_messages
for each row execute function public.network_enforce_message_cooldown();

revoke all on function public.network_enforce_message_cooldown() from public, anon, authenticated;
