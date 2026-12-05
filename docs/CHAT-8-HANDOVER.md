# Chat 8 Operating Handover

Updated: 2026-12-06 (Asia/Kolkata)

## Active schedules
Exactly three ChatGPT scheduled tasks are enabled: Autonomous Revenue Builder, Affiliate & Inbox Operator, and Free Funding & Partner Hunter. Do not create duplicates. Four separate TinyFish monitors are also active.

## Infrastructure
- Repository: `1tmani/selene-ethereal-butterfly-space`, `main`.
- Vercel team plan: Hobby.
- Production project: `selene_omega_final_fixed` (`prj_wc8poSkxTGKdp4U9X9z5VIAKwme0`).
- Latest verified production deployment: `dpl_Fb4ktjCcXbwmaZGoCa2hfmfCAqrd`, READY, source commit `b3c1e53ea11a2f19d8d51c4e27a6ff62de82c812`, created 2026-12-05 18:35:08 UTC.
- Production alias includes `www.seleneetherealbutterfly.space`.
- Main HEAD at this handover: `f66ac3aec03057c506866dcdc857ffe9dbe21097`. Production trails main.
- Apex domain still serves a different site/project. Do not change DNS or domain assignment without approval.
- Vercel deployment quota was previously reported exhausted. Continue code/research; do not repeatedly trigger deployment attempts. Deploy latest main only after availability is confirmed.

## Supabase snapshot (read-only)
- Prospects: 46.
- Partner leads: 0.
- Outreach activity: 4.
- Site events: 17 (not unique visitors).
- Affiliate link records: 5. Approved: FTMO Global, FundedSquad, AWeber. Pending: Clarity Traders, FundedNext.
- Event breakdown: /business.html 8 page views; / 5; XAUUSD checklist 2; static-vs-trailing drawdown 1; /software.html 1. No CTA-click or Network page-view events appeared in the query. Do not claim unique visitors, conversions or revenue.

## Production/source drift
The 2026-12-05 Ops Sentinel report showed live /network.html and /space.html without titles, and missing analytics on /space.html and the AI-agent insight page. Current source files contain titles and load `/selene-analytics.js`. Treat this as production/source drift until a newer deployment is live and public routes are rechecked. Do not add duplicate title or analytics tags.

## Referral attribution status (read-only audit)
- Supabase Edge Function `network-referral-attribute` is ACTIVE, version 1, with JWT verification enabled.
- `network.html` invokes the function after an authenticated session when a pending invite code exists in local storage.
- Referral code, referral event and reward ledger tables exist with RLS enabled. A unique constraint on `referred_user_id` prevents multiple referral attributions per account.
- Current row counts: referral codes 0, referral events 0, reward ledger 0.
- The endpoint records attribution as `pending`; it does not issue rewards. Self-referrals are rejected.
- Keep rewards and payouts disabled. Before activation, add/verify account-abuse controls, qualification rules, admin review, idempotency and published terms; run end-to-end tests.

## Chat 8 change
- Branch: `chat-8/creator-onboarding-final-v2`.
- Commit: `e12a90cd6ce3a72f4809746a99aef82c3363d257`.
- Change: rename the creator profile save action to "Save profile privately for review". Main already states profiles remain private until the network owner publishes approved profiles.
- Branch file was fetched and verified after the update. Content-only; no database, auth, referral rewards, payments, DNS, customer records or production settings changed. Not deployed.
- Create a PR and recheck mergeability against main. Previous PR #11 was closed as superseded; PR #13 was based on an older main and diverged because main changed concurrently.

## Next
1. Open a clean PR from this branch and verify mergeability.
2. Confirm Vercel availability, deploy latest main only when safe, and verify www routes.
3. Re-run Ops Sentinel after deployment; fix only remaining live defects.
4. Continue website/conversion, SEO, qualified customer acquisition, affiliate/partner research and resilience in parallel.
5. Keep referral rewards disabled until attribution, abuse controls, published terms and reward-ledger tests pass.
