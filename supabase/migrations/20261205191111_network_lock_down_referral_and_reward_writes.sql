-- Referral events and reward ledger are server-managed only.
revoke insert, update, delete on table public.network_referral_events from anon, authenticated, public;
revoke insert, update, delete on table public.network_reward_ledger from anon, authenticated, public;
grant select on table public.network_referral_events to authenticated;
grant select on table public.network_reward_ledger to authenticated;
