create table if not exists public.selene_saas_leads (
  id uuid primary key default gen_random_uuid(),
  company_name text not null check (char_length(company_name) between 2 and 120),
  contact_name text not null check (char_length(contact_name) between 2 and 100),
  work_email text not null check (char_length(work_email) <= 254),
  website text,
  team_size text,
  message text,
  consent boolean not null default false,
  status text not null default 'new' check (status in ('new','contacted','qualified','pilot','closed','spam')),
  source text not null default 'saas_landing_page',
  created_at timestamptz not null default now()
);

create index if not exists selene_saas_leads_created_at_idx
  on public.selene_saas_leads (created_at desc);
create index if not exists selene_saas_leads_email_created_idx
  on public.selene_saas_leads (lower(work_email), created_at desc);

alter table public.selene_saas_leads enable row level security;
revoke all on table public.selene_saas_leads from anon, authenticated;
