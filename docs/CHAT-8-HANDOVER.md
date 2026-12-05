# Chat 8 Operating Handover

Updated: 2026-12-06 (Asia/Kolkata)

## Active operating tasks
Exactly three ChatGPT scheduled tasks are enabled:
- Autonomous Revenue Builder
- Affiliate & Inbox Operator
- Free Funding & Partner Hunter

Do not create duplicate schedules. Four separate TinyFish monitors are already active; they are not additional ChatGPT scheduled tasks.

## Verified infrastructure snapshot
- Canonical repository: `1tmani/selene-ethereal-butterfly-space`, branch `main`.
- Vercel team plan: Hobby.
- Production project: `selene_omega_final_fixed` (`prj_wc8poSkxTGKdp4U9X9z5VIAKwme0`).
- Current verified production deployment: `dpl_Fb4ktjCcXbwmaZGoCa2hfmfCAqrd`, READY, created 2026-12-05 18:35:08 UTC, source commit `b3c1e53ea11a2f19d8d51c4e27a6ff62de82c812`.
- Production alias includes `www.seleneetherealbutterfly.space`.
- Latest observed main commit at handover: `f9ebc678d9fdc20adb9c4305443d06149eff4fcf`, created 2026-12-05 18:50:33 UTC. Production therefore trails main by later source/report commits.
- The apex domain still serves a different site/project. Do not change domain assignment or DNS without explicit approval.
- Vercel deployment quota was previously reported exhausted. Continue source work and verification; do not repeatedly trigger deployments. Deploy the latest main only after availability is confirmed.

## Supabase snapshot
Read-only counts on 2026-12-06:
- `selene_prospect_pipeline`: 46 records.
- `selene_partner_leads`: 0 records.
- `selene_outreach_activity`: 4 records.
- `selene_site_events`: 17 events.
- `selene_affiliate_links`: 5 records: FTMO Global Affiliate, FundedSquad Partner, AWeber Advocate approved; Clarity Traders Affiliate and FundedNext Partner Programme pending.

The 17 site events are not unique visitors. Current event breakdown:
- `/business.html`: 8 page views.
- `/`: 5 page views.
- `/xauusd-mt5-prop-firm-checklist.html`: 2 page views.
- `/static-vs-trailing-drawdown-prop-firm.html`: 1 page view.
- `/software.html`: 1 page view.
- No CTA-click events appeared in this query; no Network page-view event appeared. Do not claim visitor, conversion or revenue totals from these event rows.

## Production/source drift to resolve
The 2026-12-05 Ops Sentinel report showed live /network.html and /space.html without titles, and reported missing analytics on /space.html and the AI-agent insight page. Current GitHub source inspection confirms:
- `network.html` has a title and loads `/selene-analytics.js`.
- `space.html` has a title and loads `/selene-analytics.js`.
- `insights/ai-agent-control-gap-2026.html` has a title and loads `/selene-analytics.js`.

Treat this as likely production/source drift until the latest deployment is live and the public routes are rechecked. Do not "fix" source tags that already exist.

## Chat 8 source change
- Branch: `chat-8/creator-onboarding-clarity`.
- Commit: `85e0b0271509fd825968cb4be3693100acf6549b`.
- PR #11: https://github.com/1tmani/selene-ethereal-butterfly-space/pull/11
- Change: creator-profile onboarding now explains private saving and owner approval before public directory visibility; save button says "Save profile privately for review".
- Verified by refetching the branch file and checking the new copy; old copy is absent.
- Content-only. No database, auth, rewards, payment, DNS or production settings changed. Not deployed.
- PR is open and GitHub reported mergeable=false at creation. Recheck against the latest main before merge; do not force-push or overwrite concurrent work.

## Immediate next actions
1. Recheck main HEAD and PR #11 mergeability; reconcile with concurrent commits safely.
2. Confirm current production deployment and Vercel deployment availability; only then deploy latest main and verify www routes.
3. Fix the audit/source drift only if it remains after production is current.
4. Improve Network onboarding and distribution; keep referral rewards disabled until attribution, abuse controls, terms and reward-ledger tests are complete.
5. Continue the four business engines and resilience work in parallel. Keep all prospect and partner claims evidence-backed.
