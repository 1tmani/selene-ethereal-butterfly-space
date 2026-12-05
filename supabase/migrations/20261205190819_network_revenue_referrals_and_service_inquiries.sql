-- Selene Network revenue engine: private customer inquiries, safe referral attribution,
-- administrator-qualified non-cash community points. No payment or cash reward is enabled.

create unique index if not exists network_referral_codes_code_uidx
on public.network_referral_codes (upper(code));
create unique index if not exists network_referral_events_one_referral_per_account_uidx
on public.network_referral_events (referred_user_id);
create index if not exists network_referral_events_referrer_created_idx
on public.network_referral_events (referrer_user_id, created_at desc);

alter table public.network_referral_events drop constraint if exists network_referral_events_status_check;
alter table public.network_referral_events add constraint network_referral_events_status_check check (status in ('pending','qualified','rejected'));
alter table public.network_referral_events drop constraint if exists network_referral_events_no_self_referral;
alter table public.network_referral_events add constraint network_referral_events_no_self_referral check (referrer_user_id <> referred_user_id);

alter table public.network_reward_ledger drop constraint if exists network_reward_ledger_points_check;
alter table public.network_reward_ledger add constraint network_reward_ledger_points_check check (points > 0 and points <= 100000);
alter table public.network_reward_ledger drop constraint if exists network_reward_ledger_status_check;
alter table public.network_reward_ledger add constraint network_reward_ledger_status_check check (status in ('pending','approved','reversed'));
create unique index if not exists network_reward_ledger_one_referral_reward_uidx
on public.network_reward_ledger (referral_event_id) where referral_event_id is not null;

create table if not exists public.network_service_inquiries (
 id uuid primary key default gen_random_uuid(),
 service_listing_id uuid not null references public.network_service_listings(id) on delete cascade,
 buyer_user_id uuid not null references auth.users(id) on delete cascade,
 provider_user_id uuid not null references auth.users(id) on delete cascade,
 brief text not null check (char_length(btrim(brief)) between 10 and 2000),
 status text not null default 'new' check (status in ('new','contacted','accepted','declined','closed')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 constraint network_service_inquiries_no_self check (buyer_user_id <> provider_user_id),
 constraint network_service_inquiries_one_per_buyer_listing unique (service_listing_id,buyer_user_id)
);
create index if not exists network_service_inquiries_provider_idx on public.network_service_inquiries(provider_user_id,status,created_at desc);
create index if not exists network_service_inquiries_buyer_idx on public.network_service_inquiries(buyer_user_id,created_at desc);
alter table public.network_service_inquiries enable row level security;

drop policy if exists network_service_inquiries_create on public.network_service_inquiries;
create policy network_service_inquiries_create on public.network_service_inquiries for insert to authenticated
with check (buyer_user_id = (select auth.uid()) and buyer_user_id <> provider_user_id and exists (
 select 1 from public.network_service_listings l where l.id = service_listing_id and l.owner_user_id = provider_user_id and l.status = 'published'
));
drop policy if exists network_service_inquiries_participant_read on public.network_service_inquiries;
create policy network_service_inquiries_participant_read on public.network_service_inquiries for select to authenticated
using (buyer_user_id = (select auth.uid()) or provider_user_id = (select auth.uid()) or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'));
drop policy if exists network_service_inquiries_provider_update on public.network_service_inquiries;
create policy network_service_inquiries_provider_update on public.network_service_inquiries for update to authenticated
using (provider_user_id = (select auth.uid()) or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'))
with check (provider_user_id = (select auth.uid()) or ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'));
revoke all on table public.network_service_inquiries from anon, public;
grant select, insert on table public.network_service_inquiries to authenticated;
grant update(status,updated_at) on table public.network_service_inquiries to authenticated;

create or replace function public.network_guard_service_inquiry()
returns trigger language plpgsql security invoker set search_path = 'public'
as $function$
declare listing_owner uuid; listing_state text; recent_count integer;
begin
 if auth.uid() is null or new.buyer_user_id <> auth.uid() then raise exception 'Authentication required' using errcode='28000'; end if;
 select owner_user_id,status into listing_owner,listing_state from public.network_service_listings where id=new.service_listing_id;
 if listing_owner is null or listing_state <> 'published' or listing_owner <> new.provider_user_id then raise exception 'Service is not available for inquiries' using errcode='22023'; end if;
 if new.buyer_user_id = listing_owner then raise exception 'You cannot inquire about your own listing' using errcode='22023'; end if;
 select count(*) into recent_count from public.network_service_inquiries where buyer_user_id=auth.uid() and created_at > now()-interval '24 hours';
 if recent_count >= 10 then raise exception 'Daily inquiry limit reached. Please try again tomorrow.' using errcode='P0001'; end if;
 new.updated_at := now(); return new;
end;
$function$;
drop trigger if exists network_service_inquiry_guard on public.network_service_inquiries;
create trigger network_service_inquiry_guard before insert on public.network_service_inquiries for each row execute function public.network_guard_service_inquiry();
revoke all on function public.network_guard_service_inquiry() from public, anon, authenticated;

create or replace function public.network_qualify_referral(target_event_id uuid)
returns uuid language plpgsql security definer set search_path = 'public', 'auth'
as $function$
declare actor uuid := auth.uid(); referral public.network_referral_events%rowtype; reward_id uuid;
begin
 if actor is null or coalesce(auth.jwt() -> 'app_metadata' ->> 'role','') <> 'admin' then raise exception 'Administrator access required' using errcode='42501'; end if;
 select * into referral from public.network_referral_events where id=target_event_id for update;
 if not found then raise exception 'Referral not found' using errcode='22023'; end if;
 if referral.status='rejected' then raise exception 'Rejected referrals cannot be qualified' using errcode='22023'; end if;
 if referral.status='qualified' then select id into reward_id from public.network_reward_ledger where referral_event_id=referral.id; return reward_id; end if;
 update public.network_referral_events set status='qualified',qualified_at=now() where id=referral.id;
 insert into public.network_reward_ledger(user_id,referral_event_id,reward_code,points,status)
 values(referral.referrer_user_id,referral.id,'CREATOR_REFERRAL_100',100,'pending')
 on conflict (referral_event_id) where referral_event_id is not null do update set referral_event_id=excluded.referral_event_id
 returning id into reward_id;
 return reward_id;
end;
$function$;
revoke all on function public.network_qualify_referral(uuid) from public, anon;
grant execute on function public.network_qualify_referral(uuid) to authenticated;
