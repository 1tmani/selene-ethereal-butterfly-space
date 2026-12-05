# Chat 6 — Selene Ecosystem Execution Plan

Last updated: 2026-12-06

## Operating mandate

Coordinate the Selene ecosystem as one product portfolio. Prefer small, verifiable, reversible improvements that preserve existing pages and functionality. Continue useful repository work when a deployment provider is unavailable.

This plan is an execution queue, not a claim that every listed capability is already live.

## Current verified baseline

- Repository: `1tmani/selene-ethereal-butterfly-space`
- Branch: `main`
- Public site: `https://www.seleneetherealbutterfly.space/`
- Main areas documented in the root README: discovery hub, Network, Network owner workspace, business services, software/prop operations, Vault, Space Network, and technical guides.
- Supabase-backed Network foundation includes community, creator profiles, comments/reactions, freelance listings, referral foundations and moderation.
- Growth operations notes record metadata, sitemap, first-party analytics loading and the autonomous technical sentinel updates.
- The current Growth handoff explicitly says Vercel deployment was blocked by its daily API quota and that repository commits are not proof of production deployment.
- Latest confirmed production deployment for `www.seleneetherealbutterfly.space` is Vercel deployment `dpl_Fb4ktjCcXbwmaZGoCa2hfmfCAqrd`, commit `b3c1e53ea11a2f19d8d51c4e27a6ff62de82c812`. A new production deployment of the current `main` commit was attempted but Vercel returned HTTP 402 (`api-deployments-free-per-day`, more than 100 deployments; retry after 24 hours). No billing or plan settings were changed. The Vault backend endpoints are already paused live, but the updated Vault page source is not yet confirmed deployed.
- Referral rewards remain disabled pending attribution and fraud controls. Offers, prizes, payments and payouts remain disabled until terms, eligibility and fulfillment are verified.
- Selene Vault's $1 paid report checkout has been paused in the page source and at the Supabase Edge Function layer. The original checkout and verification function sources are archived under `operations/archive/`; existing order and payment-intent tables were checked and both contained zero rows at the time of the pause. Free calculator and print functionality remain available. The live endpoint response still needs an external POST smoke test.
- Selene Prop's separate Solana order-creation path was inspected: all three programme plans are inactive, `purchase_enabled=false`, and pricing remains draft pending provider setup and cost validation. Its order and payment-intent tables also contained zero rows. The authenticated creation endpoint checks these server-side flags before creating an order.

## Execution tracks

### 1. Product integrity and release readiness
- Preserve existing pages and navigation.
- Audit internal links, mobile layouts, accessibility, forms and JavaScript errors.
- Keep a clear distinction between built, configured, tested, deployed and production-verified.
- After deployment access returns, verify the deployed commit and smoke-test all major routes.

### 2. Selene Network
- Finish creator onboarding and profile submission/review lifecycle.
- Verify moderation permissions and owner workspace access boundaries.
- Complete referral attribution and abuse controls before enabling rewards.
- Add private messaging only with authorization, abuse reporting and privacy controls.
- Build directory and storefront capabilities only after the underlying data and fulfillment model are defined.

### 3. Selene Prop Intelligence
- Maintain the existing prop-firm research, calculators, comparisons and free-offer content.
- Require dated, official-source verification for firm rules and eligibility.
- Keep trading-account provisioning, payment collection and payout claims disabled until provider contracts, platform integration, risk rules and legal terms are verified.
- Clearly label simulations and estimates.

### 4. Growth and partnerships
- Improve technical SEO and page usefulness without publishing thin or duplicate pages.
- Build a sourced partner prospect list with fit, official contact source, affiliate status and follow-up state.
- Prepare outreach drafts; do not send bulk or unapproved messages.
- Track actual visits, signups and conversions only from verified analytics.

### 5. Space Network
- Preserve satellite, orbital, space-weather and solar-energy tools.
- Validate provider availability, timestamps, units, coordinate handling and error states.
- Label estimates and externally sourced data clearly.

### 6. Revenue experiments
- Prioritize products/services with a clear buyer, deliverable, price and fulfillment path.
- Test demand before building complex payment or reward systems.
- No paid infrastructure, ad spend, financial commitments, public claims, or irreversible account changes without explicit approval.

## Release checklist

- [ ] Source changes committed to the intended branch.
- [ ] Relevant pages and assets checked for broken paths.
- [ ] JavaScript syntax and basic input validation checked.
- [ ] Mobile viewport reviewed.
- [ ] Security and privacy boundaries reviewed.
- [ ] External integrations identified as live, configured, mocked or unavailable.
- [ ] Deployment status verified separately from source status.
- [ ] Production smoke test completed after deployment.

## Handoff standard

For each work session, report:
1. What changed, with exact paths and commit reference.
2. What was tested and what was not.
3. Whether the change is deployed and production-verified.
4. Current blocker, if any.
5. The next highest-value task.

## Autonomy boundaries

Proceed without asking for routine, reversible code and documentation changes within the user's repository. Do not spend money, change billing, expose credentials, send external messages, publish sensitive claims, activate payments/rewards, alter trading accounts, or make legal/financial commitments without explicit authorization. Do not claim continuous background work; resume execution when an active session or scheduled automation invokes it.
