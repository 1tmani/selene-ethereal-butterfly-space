-- Admin-only review actions for referral attribution and non-cash community points.
create or replace function public.network_reject_referral(target_event_id uuid)
returns boolean language plpgsql security definer set search_path = 'public', 'auth'
as $function$
begin
 if auth.uid() is null or coalesce(auth.jwt() -> 'app_metadata' ->> 'role','') <> 'admin' then raise exception 'Administrator access required' using errcode='42501'; end if;
 update public.network_referral_events set status='rejected',qualified_at=null where id=target_event_id and status='pending';
 return found;
end;
$function$;

create or replace function public.network_review_community_reward(target_reward_id uuid, decision text)
returns boolean language plpgsql security definer set search_path = 'public', 'auth'
as $function$
begin
 if auth.uid() is null or coalesce(auth.jwt() -> 'app_metadata' ->> 'role','') <> 'admin' then raise exception 'Administrator access required' using errcode='42501'; end if;
 if decision not in ('approved','reversed') then raise exception 'Invalid reward decision' using errcode='22023'; end if;
 update public.network_reward_ledger set status=decision where id=target_reward_id and status='pending';
 return found;
end;
$function$;

revoke all on function public.network_reject_referral(uuid) from public, anon;
revoke all on function public.network_review_community_reward(uuid,text) from public, anon;
grant execute on function public.network_reject_referral(uuid) to authenticated;
grant execute on function public.network_review_community_reward(uuid,text) to authenticated;
