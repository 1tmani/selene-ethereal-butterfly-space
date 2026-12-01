-- Selene revenue controls: SaaS catalogue, live-capital allocation records,
-- and a balanced append-only ledger posting gate.

create table if not exists public.selene_saas_plan_catalog (
  code text primary key check (code in ('starter','growth','white_label')),
  name text not null,
  currency char(3) not null default 'USD',
  monthly_amount_minor bigint not null check (monthly_amount_minor >= 0),
  setup_fee_minor bigint check (setup_fee_minor >= 0),
  max_trader_profiles integer,
  included_modules jsonb not null default '[]'::jsonb,
  active boolean not null default false,
  created_at timestamptz not null default now()
);

insert into public.selene_saas_plan_catalog
  (code,name,currency,monthly_amount_minor,setup_fee_minor,max_trader_profiles,included_modules,active)
values
 ('starter','Starter','USD',19900,49900,250,'["trader_portal","challenge_status","standard_support"]'::jsonb,false),
 ('growth','Growth','USD',49900,149900,1500,'["trader_portal","challenge_status","risk_dashboard","payout_queue","partner_crm","reporting"]'::jsonb,false),
 ('white_label','White-label','USD',149900,null,null,'["custom_branding","multi_team","risk_dashboard","payout_workflows","priority_support"]'::jsonb,false)
on conflict (code) do update set
  name=excluded.name,
  currency=excluded.currency,
  monthly_amount_minor=excluded.monthly_amount_minor,
  setup_fee_minor=excluded.setup_fee_minor,
  max_trader_profiles=excluded.max_trader_profiles,
  included_modules=excluded.included_modules,
  active=false;

create table if not exists public.selene_live_capital_allocations (
  id uuid primary key default gen_random_uuid(),
  trading_account_id uuid not null references public.selene_trading_accounts(id) on delete restrict,
  capital_provider text not null,
  provider_allocation_ref text,
  currency char(3) not null,
  allocated_capital_minor bigint not null check (allocated_capital_minor > 0),
  max_loss_minor bigint not null check (max_loss_minor > 0 and max_loss_minor <= allocated_capital_minor),
  trader_profit_share_bps integer not null check (trader_profit_share_bps between 0 and 10000),
  firm_profit_share_bps integer not null check (firm_profit_share_bps between 0 and 10000),
  status text not null default 'pending' check (status in ('pending','approved','active','suspended','closed')),
  provider_contract_ref text,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  check (trader_profit_share_bps + firm_profit_share_bps = 10000)
);

create index if not exists selene_live_allocations_account_idx
  on public.selene_live_capital_allocations(trading_account_id,status);

alter table public.selene_saas_plan_catalog enable row level security;
alter table public.selene_live_capital_allocations enable row level security;
revoke all on public.selene_saas_plan_catalog, public.selene_live_capital_allocations
  from public, anon, authenticated;
grant select, insert, update on public.selene_saas_plan_catalog to service_role;
grant select, insert, update on public.selene_live_capital_allocations to service_role;

alter table public.selene_ledger_transactions
  alter column status set default 'pending';

create or replace function public.selene_check_ledger_balance(p_transaction_id uuid)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  tx_currency char(3);
  debit_total bigint;
  credit_total bigint;
  entry_count integer;
  currency_mismatch boolean;
begin
  select currency into tx_currency
  from public.selene_ledger_transactions
  where id = p_transaction_id;

  if tx_currency is null then
    return false;
  end if;

  select count(*),
         coalesce(sum(amount_minor) filter (where entry_side='debit'),0),
         coalesce(sum(amount_minor) filter (where entry_side='credit'),0),
         coalesce(bool_or(currency <> tx_currency),false)
    into entry_count,debit_total,credit_total,currency_mismatch
  from public.selene_ledger_entries
  where transaction_id=p_transaction_id;

  return entry_count >= 2 and debit_total > 0 and debit_total=credit_total and not currency_mismatch;
end;
$$;

create or replace function public.selene_guard_ledger_transaction()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if tg_op='DELETE' then
    raise exception 'Ledger transactions cannot be deleted; post a reversing transaction';
  end if;

  if tg_op='UPDATE' then
    if (new.id,new.source,new.source_event_id,new.source_reference,new.currency,new.description,new.created_at)
       is distinct from
       (old.id,old.source,old.source_event_id,old.source_reference,old.currency,old.description,old.created_at) then
      raise exception 'Ledger transaction details are immutable';
    end if;
    if old.status <> 'pending' or new.status <> 'posted' then
      raise exception 'Only pending to posted is an allowed ledger status transition';
    end if;
    if not public.selene_check_ledger_balance(new.id) then
      raise exception 'Ledger transaction is not balanced';
    end if;
    return new;
  end if;

  return new;
end;
$$;

create or replace function public.selene_guard_ledger_entry_insert()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  tx_status text;
  tx_currency char(3);
begin
  select status,currency into tx_status,tx_currency
  from public.selene_ledger_transactions
  where id=new.transaction_id
  for key share;

  if tx_status is distinct from 'pending' then
    raise exception 'Ledger entries can only be added to pending transactions';
  end if;
  if new.currency <> tx_currency then
    raise exception 'Ledger entry currency must match transaction currency';
  end if;
  return new;
end;
$$;

drop trigger if exists selene_ledger_transactions_immutable on public.selene_ledger_transactions;
create trigger selene_ledger_transactions_immutable
before update or delete on public.selene_ledger_transactions
for each row execute function public.selene_guard_ledger_transaction();

drop trigger if exists selene_ledger_entries_immutable on public.selene_ledger_entries;
create trigger selene_ledger_entries_immutable
before update or delete on public.selene_ledger_entries
for each row execute function public.selene_reject_ledger_mutation();

drop trigger if exists selene_ledger_entries_pending_only on public.selene_ledger_entries;
create trigger selene_ledger_entries_pending_only
before insert on public.selene_ledger_entries
for each row execute function public.selene_guard_ledger_entry_insert();

comment on table public.selene_saas_plan_catalog is
  'Draft SaaS pricing catalogue; all plans remain inactive until billing and delivery are approved.';
comment on table public.selene_live_capital_allocations is
  'Private records of real capital allocations confirmed by an external provider; pending by default.';
