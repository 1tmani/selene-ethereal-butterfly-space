create table if not exists public.selene_site_events (
  id uuid primary key default gen_random_uuid(),
  event_name text not null check (event_name in ('page_view','guide_open','guide_question','cta_click')),
  page_path text not null check (char_length(page_path) between 1 and 160),
  referrer_host text check (referrer_host is null or char_length(referrer_host) <= 120),
  utm_source text check (utm_source is null or char_length(utm_source) <= 80),
  created_at timestamptz not null default now()
);

create index if not exists selene_site_events_created_at_idx
  on public.selene_site_events (created_at desc);
create index if not exists selene_site_events_name_created_idx
  on public.selene_site_events (event_name, created_at desc);

alter table public.selene_site_events enable row level security;
revoke all on table public.selene_site_events from anon, authenticated;
grant all on table public.selene_site_events to service_role;

comment on table public.selene_site_events is
  'Privacy-minimal first-party site events. Stores event type, path, referring host and campaign source only; no IP, full referrer URL, email or persistent visitor identifier.';
