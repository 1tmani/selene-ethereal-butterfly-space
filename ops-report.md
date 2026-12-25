# Selene Ops Sentinel

Checked: 2026-12-24T10:46+00:00 UTC

**Health:** needs_attention

## Production pages
- [200] / — title: Selene Prop Intelligence | Free Trials, Prop Offers & Risk Tools; mobile viewport: True
- [200] /xauusd-mt5-prop-firm-checklist.html — title: XAUUSD Prop Firm Rules: 9 Checks Before You Pay | Selene Prop; mobile viewport: True
- [200] /static-vs-trailing-drawdown-prop-firm.html — title: Static vs Trailing Drawdown: Prop-Firm Rules Explained | Selene; mobile viewport: True
- [200] /business.html — title: Selene Business Studio | Ecommerce Audits & Automation; mobile viewport: True
- [200] /software.html — title: Selene Engine | Prop Firm Software; mobile viewport: True
- [200] /network.html — title: Selene Network | Create · Connect · Grow; mobile viewport: True
- [200] /space.html — title: Selene Space Network | Mission Control; mobile viewport: True
- [200] /insights/ai-agent-control-gap-2026.html — title: The AI Agent Control Gap: The 99% Warning | Selene Insights; mobile viewport: True

## Navigation audit
- Repository source links: 15
- Live production links: 15
- Source target: present — /business.html
- Source target: present — /ecommerce-storefront-audit-checklist.html
- Source target: present — /floating-loss-equity-drawdown-prop-firm.html
- Source target: present — /free-prop-firm-trial-vs-funded-account.html
- Source target: present — /guide.html
- Source target: present — /insights/ai-agent-control-gap-2026.html
- Source target: present — /network-dashboard.html
- Source target: present — /network.html
- Source target: present — /software.html
- Source target: present — /space-guide.html
- Source target: present — /space.html
- Source target: present — /static-vs-trailing-drawdown-prop-firm.html
- Source target: present — /vault.html
- Source target: present — /xauusd-mt5-prop-firm-checklist.html
- Live route: [200] /ecommerce-storefront-audit-checklist.html
- Live route: [200] /floating-loss-equity-drawdown-prop-firm.html
- Live route: [200] /free-prop-firm-trial-vs-funded-account.html
- Live route: [200] /guide.html
- Live route: [200] /network-dashboard.html
- Live route: [200] /space-guide.html
- Live route: [200] /vault.html

## Domain routing
- www: https://www.seleneetherealbutterfly.space
- apex: [200] https://seleneetherealbutterfly.space/ — Selene Prop Intelligence | Free Prop Firm Offers & Trials

## Client assets
- [200] /selene-experience.css
- [200] /selene-guide.js
- [200] /selene-analytics.js

## Public Edge Function preflight
- [200] selene-site-guide
- [200] selene-site-analytics

## Sitemap
- Valid

## Warnings
- Apex domain serves different page content from www. Domain assignment needs owner review; no DNS change was made.

## Issues
- None

This report measures technical reachability and source structure only. It does not claim visitor counts, search rankings, leads, conversions or revenue.


## Autonomous operating run — 2026-12-25

**Website / conversion**
- Added an evidence-preparation guide to `/vault.html` (rulebook version, balance/equity snapshots, drawdown method, payout conditions, trade records and timestamps). It is additive; calculator, payment code, account provisioning and customer data were untouched.
- Commit: `5f59ed533402fc3bc5e9db1dde3df98664a2688c`.
- Production deployment: `dpl_ANY9p93sXHBRiSLF4ZVrmufzv2HT`, READY; www alias attached. Verified `https://www.seleneetherealbutterfly.space/vault.html` returned HTTP 200 and included the new section, existing navigation links and viewport metadata.
- Vercel runtime errors: none found in the prior 7-day window. The previous ops report still flags the apex/www content mismatch; no DNS or domain assignment was changed.

**Organic acquisition / measurement**
- `robots.txt` allows public crawling and points to the canonical sitemap; sitemap XML was present and valid in the last sentinel report. The Vault page retains its canonical URL and index/follow metadata.
- Vercel Web Analytics is not enabled. The privacy-minimal `selene_site_events` table has 55 `page_view` events, latest 2026-12-21; this is not a unique-visitor or conversion count. No ranking or revenue claim is made.

**Customer acquisition**
- Supabase snapshot: 73 prospect rows, 18 outreach-activity rows; status distribution 52 researched, 10 contacted, 7 drafted, 4 replied. No new consented enquiry or recent genuine customer reply was identified in the inspected inbox window. No marketing email was sent.
- Added Traya to the local fallback inbox as `researched_unqualified`: Verlinvest's official company page confirms the ₹500 crore Series C announcement dated 2026-12-22. The only official contact route found was customer support; no commercial contact was verified, so no outreach was sent.
- Sources: https://www.verlinvest.com/brands/traya/ ; https://www.vccircle.com/haircarebrand-traya-raises-series-c-funding-from-verlinvest ; https://www.livemint.com/companies/news/traya-raises-rs-500-crore-verlinvest-at-rs-3200-crore-valuation-11797910940298.html

**Affiliate / partner review**
- Affiliate ledger: 21 links (15 pending, 3 approved, 2 rejected, 1 paused); partner intake table currently has 0 records.
- SEQUIANT's 2026-12-24 reply says it will notify when final terms are published; no follow-up is due yet and no terms were accepted. FundedSquad still lacks a verified personal link. AquaFunded remains approved but not promoted while attribution/checkout route gaps remain. No new referral link was added.

**Internal tooling / resilience**
- Latest GitHub Pages build for commit `052f7d2` succeeded; daily prop monitor and customer research workflows also completed successfully on 2026-12-25.
- Separate Vercel project `selene-trade-intelligence` repeatedly fails with `NOW_SANDBOX_WORKER_ROOTDIR_NOT_EXIST`: its configured root directory `trade-intelligence` does not exist. This is isolated from the production www project; no project settings were changed.
- TinyFish wallet read-only balance: USD 0.776; auto-reload unconfigured. No paid research, browser steps, top-up or monitor run was initiated.
- Claude workspace `selene-agent-lab` was inspected as read-only; no deployment or configuration changes.

**Next queue**
1. Keep the www production project on the verified working pipeline; next run should rerun the full ops sentinel against the latest deployment.
2. Identify a business-facing contact for Traya before qualification; keep all support-only contacts out of sales outreach.
3. Wait for SEQUIANT's final published terms; obtain a verified FundedSquad link and AquaFunded attribution/checkout confirmation before promotion.
4. Have the project owner correct the separate `selene-trade-intelligence` Root Directory setting if that project is intended to deploy. Do not alter it automatically.
5. Add free measurement only after deciding which privacy-safe conversion events are needed; current Vercel Web Analytics integration is absent.
