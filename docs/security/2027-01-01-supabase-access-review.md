# Supabase access and performance review — 2027-01-01

Project: `twvizbytajcehvfeephj`
Inspection: read-only Supabase schema, migrations, Edge Functions, security/performance advisors and five SECURITY DEFINER definitions.

## Executive summary

No production permissions, RLS policies, schema or indexes were changed. Advisor findings are risk indicators, not proof that rows are externally readable. RLS filtering and table privileges must be assessed together.

## 1. RLS enabled with no policies (14)

The advisor reports these 14 tables:
- `marketplace`
- `selene_affiliate_links`
- `selene_free_account_applications`
- `selene_launch_waitlist`
- `selene_ledger_entries`
- `selene_ledger_transactions`
- `selene_live_capital_allocations`
- `selene_partner_leads`
- `selene_saas_leads`
- `selene_saas_plan_catalog`
- `selene_site_events`
- `selene_vault_orders`
- `selene_vault_payment_intents`
- `selene_webhook_events`

With RLS enabled and no policies, ordinary roles are generally denied row access through RLS. Do not add broad policies just to silence the advisor. Validate intended service-role/Edge Function paths and confirm no client role requires direct access.

## 2. anon-visible GraphQL objects (6)

The advisor identifies anon SELECT visibility for:
- `network_comments`
- `network_creator_profiles`
- `network_post_reactions`
- `network_posts`
- `network_service_listings`
- `selene_public_trader_profiles`

Some may intentionally support public content. For each, document the public fields and verify RLS excludes drafts, private profiles, blocked users and hidden records. If public discovery is not intended, revoke anon SELECT in a reviewed migration after checking application dependencies.

## 3. authenticated-visible GraphQL objects (35)

The advisor flags 35 objects visible to signed-in users. Higher-priority review targets include:
- `mt5_connector_keys`
- `network_messages`
- `network_conversations`
- `network_member_reports`
- `network_referral_events`
- `network_reward_ledger`
- `selene_solana_payment_intents`
- `selene_audit_logs`
- `selene_outreach_activity`
- `selene_payout_requests`
- `selene_saas_subscriptions`
- `selene_saas_tenants`

GraphQL schema visibility does not bypass RLS. Review table grants, RLS policy predicates, views, function paths and actual data classification before changing grants. Connector credentials and private messages should not be directly readable by ordinary authenticated users unless narrowly scoped and proven necessary.

## 4. SECURITY DEFINER RPC review (5)

All five functions were inspected using `pg_get_functiondef`. All have `anon EXECUTE=false`, `authenticated EXECUTE=true`, and `SET search_path TO public, auth`.

| Function | Observed guard |
|---|---|
| `network_create_conversation` | Requires auth.uid(); rejects self/null target; validates target user; checks blocks; validates message length. |
| `network_mark_conversation_read` | Requires auth.uid(); confirms caller is a conversation participant before updating unread incoming messages. |
| `network_qualify_referral` | Requires non-null auth.uid() and JWT app_metadata role=admin; locks referral row; handles rejected/already-qualified cases. |
| `network_reject_referral` | Requires non-null auth.uid() and JWT app_metadata role=admin; only changes pending referral. |
| `network_review_community_reward` | Requires non-null auth.uid() and JWT app_metadata role=admin; validates decision against approved/reversed. |

No immediate privilege defect was proven from these definitions. Hardening opportunity: pin search_path to trusted schemas (for example pg_catalog, public, auth) and schema-qualify auth.uid()/auth.jwt() in a migration proposal, then test role claims and every call site. Do not change production without explicit approval.

## 5. Performance advisor

- 20 unindexed foreign keys.
- One duplicate-index finding on `network_referral_events` (two identical unique indexes).
- One multiple-permissive-SELECT-policy finding on `network_member_blocks`.
- Additional unused-index findings.

Do not drop indexes based only on a low-traffic advisor snapshot. Compare query plans, write cost, constraints and retention first. For the duplicate unique indexes, verify constraint/index ownership before proposing removal.

## 6. Recommended review sequence

1. Verify direct grants and RLS policies for connector keys, messages, payment intents, audit logs and outreach activity.
2. Confirm the six anon-visible content tables expose only intentionally public rows.
3. Review all 35 authenticated-visible tables by data classification and policy predicates.
4. Prepare tested, least-privilege migration proposals for any confirmed over-broad grants.
5. Harden SECURITY DEFINER search_path and auth references in a feature branch; add SQL tests for unauthenticated, ordinary authenticated, participant and admin roles.
6. Review FK indexes and duplicate index with EXPLAIN/constraint metadata before any DDL.

## Evidence and limitations

- Supabase security advisor observed 2027-01-01T03:18:43Z.
- Supabase performance advisor observed during this run.
- Five function definitions and EXECUTE privileges read through read-only SQL.
- Migration inventory: 29 applied.
- Edge Functions inventory: 15 active.
- No RLS/grant/schema/index changes; no customer data exported.
