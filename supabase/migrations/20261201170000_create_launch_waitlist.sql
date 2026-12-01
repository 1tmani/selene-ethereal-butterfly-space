create table if not exists public.selene_launch_waitlist (
 id uuid primary key default gen_random_uuid(), email text not null, first_name text,
 interest text not null default 'prop_programmes' check (interest in ('prop_programmes','saas','both')),
 source text not null default 'website', source_detail text,
 consent_marketing boolean not null default false, consent_text_version text not null default '2026-12-01-v1',
 status text not null default 'subscribed' check (status in ('subscribed','unsubscribed','converted','bounced')),
 created_at timestamptz not null default now(), unsubscribed_at timestamptz,
 unique(email,interest)
);
create index if not exists selene_launch_waitlist_created_idx on public.selene_launch_waitlist(created_at desc);
alter table public.selene_launch_waitlist enable row level security;
revoke all on table public.selene_launch_waitlist from anon,authenticated;