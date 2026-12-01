-- Selene acquisition pipeline: public business research is separate from opted-in subscribers.
create table if not exists public.selene_prospect_pipeline (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  category text not null check (category in ('prop_firm','broker','prop_software_buyer','trading_community','educator','other')),
  website text,
  source_url text not null unique,
  source_published_at timestamptz,
  discovered_at timestamptz not null default now(),
  public_signal text not null,
  public_contact_route text,
  fit_score smallint not null default 0 check (fit_score between 0 and 100),
  outreach_draft text,
  status text not null default 'researched' check (status in ('researched','qualified','drafted','contacted','replied','won','lost','do_not_contact')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists selene_prospect_status_score_idx on public.selene_prospect_pipeline(status, fit_score desc, discovered_at desc);
create index if not exists selene_prospect_category_idx on public.selene_prospect_pipeline(category, discovered_at desc);

create table if not exists public.selene_outreach_activity (
  id uuid primary key default gen_random_uuid(),
  prospect_id uuid not null references public.selene_prospect_pipeline(id) on delete cascade,
  channel text not null check (channel in ('email','contact_form','linkedin','x','other')),
  activity_type text not null check (activity_type in ('drafted','sent','replied','bounced','unsubscribed','note')),
  occurred_at timestamptz not null default now(),
  public_contact_route text,
  message_subject text,
  message_body text,
  outcome text,
  created_at timestamptz not null default now()
);
create index if not exists selene_outreach_prospect_time_idx on public.selene_outreach_activity(prospect_id, occurred_at desc);

alter table public.selene_prospect_pipeline enable row level security;
alter table public.selene_outreach_activity enable row level security;
revoke all on public.selene_prospect_pipeline from anon, authenticated;
revoke all on public.selene_outreach_activity from anon, authenticated;
grant select, insert, update on public.selene_prospect_pipeline to authenticated;
grant select, insert, update on public.selene_outreach_activity to authenticated;
create policy selene_prospect_admin_all on public.selene_prospect_pipeline
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
create policy selene_outreach_admin_all on public.selene_outreach_activity
  for all to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Public trader profiles remain publicly readable only through their existing opt-in RLS rule.
revoke insert, update, delete, truncate, references, trigger on public.selene_public_trader_profiles from anon;
-- The signup trigger can still invoke this function; it is not exposed as a public RPC.
revoke execute on function public.handle_new_selene_member() from public, anon, authenticated;
