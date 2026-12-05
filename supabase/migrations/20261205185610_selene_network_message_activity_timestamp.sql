create or replace function public.network_touch_conversation()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  update public.network_conversations set updated_at = now() where id = new.conversation_id;
  return new;
end;
$$;
create trigger network_messages_touch_conversation
after insert on public.network_messages
for each row execute function public.network_touch_conversation();
revoke all on function public.network_touch_conversation() from public, anon, authenticated;
