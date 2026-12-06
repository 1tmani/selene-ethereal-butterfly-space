# Selene Ops Sentinel

Checked: 2026-12-06T04:31+00:00 UTC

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
- Repository source links: 13
- Live production links: 13
- Source target: present — /business.html
- Source target: present — /ecommerce-storefront-audit-checklist.html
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


## Deployment status after 6 Dec source update
- GitHub main contains homepage/report/state changes through commit `a32ed8fa0ceaf41f985797e20b6bb263f8f8d8e3`.
- Attempted a production deployment of that exact commit to the existing Vercel project. Vercel returned HTTP 402 `payment_required`, code `api-deployments-free-per-day`, with `retryAfter: 86400` (24 hours).
- The latest READY production deployment remains `dpl_Djp7wUjDN4pSQNi6Yd8CofX5b8Ys`, built from older commit `28fe85fbc4b6254819cd2364acb3967add38a594`. It still owns the www alias.
- A live fetch of www confirms the homepage still displays the old “Waiting for first scheduled run” label and old FTMO approval date. The new copy is committed but **not live**.
- No local Vercel CLI or checked-out repository was available for a CLI fallback. Retry after the 24-hour limit window; do not change billing, top up or alter domains.
- Existing www pages remain reachable; the apex/www content mismatch remains an owner-approval issue. No DNS/domain assignment changed.
