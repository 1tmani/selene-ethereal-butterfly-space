-- Selene Prop core schema (prepared migration; NOT applied to the database yet).
-- Apply only after the Supabase project database credentials/connectivity are restored.
create extension if not exists pgcrypto;

create table if not exists public.selene_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  country_code text,
  kyc_status text not null default 'not_started' check (kyc_status in ('not_started','pending','verified','rejected')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.selene_account_plans (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code in ('instant','one_step','two_step')),
  name text not null,
  active boolean not null default false,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.selene_orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  plan_id uuid not null references public.selene_account_plans(id),
  amount_minor bigint not null check (amount_minor >= 0),
  currency text not null default 'USD',
  status text not null default 'pending' check (status in ('pending','paid','failed','refunded','cancelled')),
  provider text,
  provider_payment_id text unique,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.selene_trading_accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id),
  order_id uuid unique references public.selene_orders(id),
  plan_code text not null check (plan_code in ('instant','one_step','two_step')),
  provider text not null default 'mt5',
  provider_account_ref text unique,
  account_size numeric(20,2) not null check (account_size > 0),
  initial_balance numeric(20,2) not null check (initial_balance > 0),
  balance numeric(20,2),
  equity numeric(20,2),
  daily_loss_limit_pct numeric(7,4),
  max_loss_limit_pct numeric(7,4),
  profit_target_pct numeric(7,4),
  status text not null default 'awaiting_allocation' check (status in ('awaiting_allocation','active','breached','passed','disabled','closed')),
  last_synced_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.selene_account_snapshots (
  id bigint generated always as identity primary key,
  account_id uuid not null references public.selene_trading_accounts(id) on delete cascade,
  observed_at timestamptz not null default now(),
  balance numeric(20,2) not null,
  equity numeric(20,2) not null,
  floating_pnl numeric(20,2) not null,
  daily_drawdown_pct numeric(9,4),
  max_drawdown_pct numeric(9,4),
  source text not null default 'mt5_bridge',
  unique(account_id, observed_at)
);
create table if not exists public.selene_rule_events (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.selene_trading_accounts(id),
  event_type text not null check (event_type in ('daily_limit_warning','daily_breach','max_loss_warning','max_loss_breach','target_reached','manual_review')),
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.selene_payout_requests (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.selene_trading_accounts(id),
  user_id uuid not null references auth.users(id),
  requested_amount_minor bigint not null check (requested_amount_minor > 0),
  currency text not null default 'USD',
  status text not null default 'requested' check (status in ('requested','under_review','approved','rejected','paid')),
  reviewer_id uuid references auth.users(id),
  provider_payout_ref text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  paid_at timestamptz
);
create table if not exists public.selene_webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null,
  event_type text not null,
  received_at timestamptz not null default now(),
  processed_at timestamptz,
  processing_status text not null default 'received' check (processing_status in ('received','processed','failed','ignored')),
  payload_digest text,
  unique(provider, provider_event_id)
);
create table if not exists public.selene_audit_logs (
  id bigint generated always as identity primary key,
  actor_user_id uuid references auth.users(id),
  action text not null,
  entity_type text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists selene_orders_user_created_idx on public.selene_orders(user_id, created_at desc);
create index if not exists selene_accounts_user_created_idx on public.selene_trading_accounts(user_id, created_at desc);
create index if not exists selene_snapshots_account_time_idx on public.selene_account_snapshots(account_id, observed_at desc);
create index if not exists selene_payouts_user_created_idx on public.selene_payout_requests(user_id, created_at desc);

alter table public.selene_profiles enable row level security;
alter table public.selene_account_plans enable row level security;
alter table public.selene_orders enable row level security;
alter table public.selene_trading_accounts enable row level security;
alter table public.selene_account_snapshots enable row level security;
alter table public.selene_rule_events enable row level security;
alter table public.selene_payout_requests enable row level security;
alter table public.selene_webhook_events enable row level security;
alter table public.selene_audit_logs enable row level security;

create policy "selene profile owner read" on public.selene_profiles for select to authenticated using (user_id = (select auth.uid()) or (auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "selene profile owner update" on public.selene_profiles for update to authenticated using (user_id = (select auth.uid()) or (auth.jwt()->'app_metadata'->>'role') = 'admin') with check (user_id = (select auth.uid()) or (auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "selene plans readable" on public.selene_account_plans for select to authenticated using (active = true or (auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "selene order owner read" on public.selene_orders for select to authenticated using (user_id = (select auth.uid()) or (auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "selene account owner read" on public.selene_trading_accounts for select to authenticated using (user_id = (select auth.uid()) or (auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "selene snapshot owner read" on public.selene_account_snapshots for select to authenticated using (exists (select 1 from public.selene_trading_accounts a where a.id = account_id and (a.user_id = (select auth.uid()) or (auth.jwt()->'app_metadata'->>'role') = 'admin')));
create policy "selene rule events owner read" on public.selene_rule_events for select to authenticated using (exists (select 1 from public.selene_trading_accounts a where a.id = account_id and (a.user_id = (select auth.uid()) or (auth.jwt()->'app_metadata'->>'role') = 'admin')));
create policy "selene payout owner read" on public.selene_payout_requests for select to authenticated using (user_id = (select auth.uid()) or (auth.jwt()->'app_metadata'->>'role') = 'admin');
create policy "selene audit admin read" on public.selene_audit_logs for select to authenticated using ((auth.jwt()->'app_metadata'->>'role') = 'admin');

grant select on public.selene_account_plans, public.selene_orders, public.selene_trading_accounts, public.selene_account_snapshots, public.selene_rule_events, public.selene_payout_requests, public.selene_audit_logs to authenticated;
grant select, update on public.selene_profiles to authenticated;
grant usage, select on sequence public.selene_account_snapshots_id_seq, public.selene_audit_logs_id_seq to authenticated;
grant all on public.selene_profiles, public.selene_account_plans, public.selene_orders, public.selene_trading_accounts, public.selene_account_snapshots, public.selene_rule_events, public.selene_payout_requests, public.selene_webhook_events, public.selene_audit_logs to service_role;
