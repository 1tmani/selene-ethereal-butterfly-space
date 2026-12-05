# Chat 8 Operating Handover

Updated: 2026-12-06 (Asia/Kolkata)

## Active operating tasks
Exactly three ChatGPT scheduled tasks are enabled:
- Autonomous Revenue Builder
- Affiliate & Inbox Operator
- Free Funding & Partner Hunter

Do not create duplicate schedules. Four separate TinyFish monitors are also active; they are not additional ChatGPT scheduled tasks.

## Verified infrastructure snapshot
- Canonical repository: `1tmani/selene-ethereal-butterfly-space`, branch `main`.
- Vercel team plan: Hobby.
- Production project: `selene_omega_final_fixed` (`prj_wc8poSkxTGKdp4U9X9z5VIAKwme0`).
- Current verified production deployment: `dpl_Fb4ktjCcXbwmaZGoCa2hfmfCAqrd`, READY, created 2026-12-05 18:35:08 UTC, source commit `b3c1e53ea11a2f19d8d51c4e27a6ff62de82c812`.
- Production alias includes `www.seleneetherealbutterfly.space`.
- Latest observed main commit at handover: `5de43084cd28e62ad1105d5fa4daf96c6c70c021`, created 2026-12-05 18:52:44 UTC. Production therefore trails later main commits.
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
- Branch: `chat-8/creator-onboarding-final`.
- Latest branch commit: `231bedc00efe2b962efea273a9de6ea833841954`.
- Proposed change: rename the creator profile save action to "Save profile privately for review". Main already explains that profiles are saved privately and the owner publishes approved profiles.
- Verified by refetching the branch file after commit; new button text is present.
- Content-only. No database, auth, rewards, payment, DNS or production settings changed. Not deployed.
- PR #12 will carry this small change and the handover. Recheck mergeability against main before merging.

## Immediate next actions
1. Recheck main HEAD and PR #12 mergeability; reconcile concurrent commits safely.
2. Confirm current production deployment and Vercel deployment availability; only then deploy latest main and verify www routes.
3. Fix the audit/source drift only if it remains after production is current.
4. Improve Network onboarding and distribution; keep referral rewards disabled until attribution, abuse controls, terms and reward-ledger tests are complete.
5. Continue the four business engines and resilience work in parallel. Keep all prospect and partner claims evidence-backed.
