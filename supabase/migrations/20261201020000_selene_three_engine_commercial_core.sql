-- Selene three-engine commercial foundation.
-- Private service-role-only billing and double-entry ledger tables.
-- No payment credentials or customer payment data are stored here.

create table if not exists public.selene_saas_tenants (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid references auth.users(id) on delete set null,
  tenant_name text not null,
  tenant_slug text not null unique,
  plan_code text not null check (plan_code in ('starter','growth','white_label','custom')),
  status text not null default 'lead' check (status in ('lead','trial','active','past_due','suspended','cancelled')),
  provider_customer_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.selene_saas_subscriptions (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null references public.selene_saas_tenants(id) on delete restrict,
  provider text not null,
  provider_subscription_id text unique,
  status text not null check (status in ('trialing','active','past_due','paused','cancelled','incomplete','unpaid')),
  currency char(3) not null,
  amount_minor bigint not null check (amount_minor >= 0),
  billing_interval text not null check (billing_interval in ('month','year')),
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.selene_ledger_transactions (
  id uuid primary key default gen_random_uuid(),
  source text not null,
  source_event_id text,
  source_reference text,
  currency char(3) not null,
  description text not null,
  status text not null default 'posted' check (status in ('pending','posted','reversed')),
  created_at timestamptz not null default now(),
  unique (source, source_event_id)
);

create table if not exists public.selene_ledger_entries (
  id uuid primary key default gen_random_uuid(),
  transaction_id uuid not null references public.selene_ledger_transactions(id) on delete restrict,
  account_code text not null check (account_code in (
    'cash_clearing','challenge_fee_revenue','saas_subscription_revenue',
    'live_trading_revenue','trader_reward_payable','reward_reserve',
    'processor_fee_expense','refund_liability','chargeback_reserve',
    'capital_partner_payable','tax_payable','operating_expense'
  )),
  entry_side text not null check (entry_side in ('debit','credit')),
  amount_minor bigint not null check (amount_minor > 0),
  currency char(3) not null,
  created_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb
);

create index if not exists selene_saas_subscriptions_tenant_idx
  on public.selene_saas_subscriptions(tenant_id, status);
create index if not exists selene_ledger_transactions_created_idx
  on public.selene_ledger_transactions(created_at desc);
create index if not exists selene_ledger_entries_transaction_idx
  on public.selene_ledger_entries(transaction_id);
create index if not exists selene_ledger_entries_account_idx
  on public.selene_ledger_entries(account_code, currency, created_at desc);

alter table public.selene_saas_tenants enable row level security;
alter table public.selene_saas_subscriptions enable row level security;
alter table public.selene_ledger_transactions enable row level security;
alter table public.selene_ledger_entries enable row level security;

revoke all on public.selene_saas_tenants, public.selene_saas_subscriptions,
  public.selene_ledger_transactions, public.selene_ledger_entries
  from public, anon, authenticated;

grant select, insert, update on public.selene_saas_tenants to service_role;
grant select, insert, update on public.selene_saas_subscriptions to service_role;
grant select, insert on public.selene_ledger_transactions to service_role;
grant select, insert on public.selene_ledger_entries to service_role;

create or replace function public.selene_reject_ledger_mutation()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  raise exception 'Selene ledger is append-only; post a reversing transaction instead';
end;
$$;

drop trigger if exists selene_ledger_transactions_immutable on public.selene_ledger_transactions;
create trigger selene_ledger_transactions_immutable
before update or delete on public.selene_ledger_transactions
for each row execute function public.selene_reject_ledger_mutation();

drop trigger if exists selene_ledger_entries_immutable on public.selene_ledger_entries;
create trigger selene_ledger_entries_immutable
before update or delete on public.selene_ledger_entries
for each row execute function public.selene_reject_ledger_mutation();

comment on table public.selene_saas_tenants is
  'Private tenant registry for Selene Prop SaaS customers; provisioned only after contract and billing approval.';
comment on table public.selene_saas_subscriptions is
  'Private SaaS subscription state synchronized from a verified billing-provider webhook.';
comment on table public.selene_ledger_transactions is
  'Append-only financial transaction headers for challenge, live trading, SaaS and payout accounting.';
comment on table public.selene_ledger_entries is
  'Append-only debit/credit entries; every posted transaction must balance by currency before posting.';
