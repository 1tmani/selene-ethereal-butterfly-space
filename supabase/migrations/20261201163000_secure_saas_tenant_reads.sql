alter table public.selene_saas_tenants enable row level security;
alter table public.selene_saas_subscriptions enable row level security;
alter table public.selene_saas_plan_catalog enable row level security;

revoke all on table public.selene_saas_tenants from anon, authenticated;
revoke all on table public.selene_saas_subscriptions from anon, authenticated;
revoke all on table public.selene_saas_plan_catalog from anon, authenticated;

grant select on table public.selene_saas_tenants to authenticated;
grant select on table public.selene_saas_subscriptions to authenticated;
grant select on table public.selene_saas_plan_catalog to anon, authenticated;

drop policy if exists selene_saas_tenant_owner_read on public.selene_saas_tenants;
create policy selene_saas_tenant_owner_read on public.selene_saas_tenants
for select to authenticated
using (owner_user_id = (select auth.uid()) or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists selene_saas_subscription_owner_read on public.selene_saas_subscriptions;
create policy selene_saas_subscription_owner_read on public.selene_saas_subscriptions
for select to authenticated
using (exists (
  select 1 from public.selene_saas_tenants t
  where t.id = selene_saas_subscriptions.tenant_id
    and (t.owner_user_id = (select auth.uid()) or ((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
));

drop policy if exists selene_saas_active_plan_public_read on public.selene_saas_plan_catalog;
create policy selene_saas_active_plan_public_read on public.selene_saas_plan_catalog
for select to anon, authenticated using (active = true);

-- The draft catalogue is private until public pricing and billing are approved.
drop policy if exists selene_saas_active_plan_public_read on public.selene_saas_plan_catalog;
revoke all on table public.selene_saas_plan_catalog from anon, authenticated;
