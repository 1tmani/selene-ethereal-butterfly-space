# Selene Engine: build and release roadmap

## Product tracks

1. **Selene Prop:** trader-facing programmes, account lifecycle, risk controls and reward workflow.
2. **Selene Engine SaaS:** multi-tenant white-label operations software sold to other prop firms.
3. **Shared platform:** authentication, audit, ledger, billing adapters, integrations and deployment automation.

## Current verified foundation

- Static Selene Prop website deployed on Vercel.
- Selene Engine SaaS enquiry page at `/software.html`.
- Supabase project contains tenant, subscription, plan-catalogue, ledger, trading-account, snapshot, rule-event, payout and audit tables.
- Public opt-in trader profile service deployed.
- MT5 telemetry bridge deployed; it accepts authenticated account telemetry and records snapshots.
- SaaS enquiry intake function deployed; the form has been browser-tested.
- SaaS lead table is private under RLS and revoked from anon/authenticated roles.
- Plan configurations exist for two-step, one-step and instant programmes; all remain inactive and purchase-disabled.
- Pure risk calculation module and GitHub Actions tests are included in this repository.

## Release stages

### Stage A: product foundation
- Maintain a single source repository and shared Supabase project.
- Keep each public brand as a separate route/site, with tenant-specific branding and access.
- Add regression tests for every published rule and pricing calculation.
- Keep secrets server-side only; never commit service-role or MT5 manager credentials.

### Stage B: operational software
- Implement tenant isolation and role-based admin permissions.
- Implement order state machine and payment-webhook idempotency.
- Connect an authorised MT5 broker Manager API for account provisioning, trading rights and account disable/close operations.
- Extend the telemetry bridge with UTC daily-reference capture, static/daily drawdown evaluation, funded floating-risk event counting and immutable reason-coded events.
- Keep risk decisions separate from broker execution; record whether a manager action was confirmed.
- Implement payout eligibility calculation, dual-control approval where required, payment-provider execution and reconciliation.

### Stage C: commercial SaaS
- Pilot with one external firm using demo accounts only.
- Add tenant onboarding, domain/branding settings, subscription entitlements and usage metering.
- Connect a payment provider only after written approval for the exact business model and jurisdiction.
- Add support, incident logging, backups, retention controls and customer-facing status page.
- Move from pilot to paid SaaS only after acceptance tests and service terms are approved.

### Stage D: Selene Prop launch gates
- Confirm company jurisdiction and counsel review.
- Obtain broker/platform agreement and MT5 Manager API credentials through the broker's secure channel.
- Complete demo-account replay tests for all drawdown and floating-risk edge cases.
- Obtain payment and payout provider underwriting approval.
- Fund and segregate reward reserves; publish the actual payout terms.
- Pass security review, reconcile test transactions, and only then enable purchase switches.

## Explicit non-claims

The current telemetry bridge is not an MT5 account-provisioning integration and cannot disable trading by itself. The risk module calculates decisions but does not execute broker-side actions. The SaaS enquiry page is not a paid checkout. No real payment collection, live capital allocation or automated cash payout is currently enabled.

## Payment adapter safety model

- Provider-specific webhook handlers must verify cryptographic signatures before calling the payment state machine.
- Payment state transitions are idempotent by provider event ID.
- Browser redirects and client-side success messages never mark an order paid.
- A successful payment event must be reconciled against provider reference, amount, currency and expected order before account provisioning.
- Refund, dispute and chargeback events remain explicit ledger events; a no-voluntary-refund policy does not suppress mandatory refunds or chargebacks.
