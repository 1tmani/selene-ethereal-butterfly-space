# Affiliate & Inbox Operator — 13 December 2026

## Inbox review
- Reviewed Inbox (10-day window), Sent (14-day window), all-mail partner/application searches (30-day window), provider-specific threads (180-day search), and 50 drafts.
- No new genuine customer or business enquiry requiring a routine reply was found.
- No outbound email was sent in this run. No duplicate replies or waitlist marketing.
- CMC Funded: last inbound reply remains 8 Dec asking for the one-page brief; brief sent 8 Dec and one follow-up sent 12 Dec. No response since. Do not follow up again without a new reply or new reason.
- GoGreen Charging: latest inbound asked for a phone number on 6 Dec; two email replies were sent (6 and 9 Dec) offering to continue by email and asking for review scope. No new reply. No further follow-up.
- AIFO: support's 10 Dec message says application remains under review; strategic partnership contact received one response on 11 Dec. No new reply.
- Lumen Futures: 10 Dec terms response remains latest. No further follow-up needed today.
- No recent partner/customer bounce detected in the searched window. Older historical bounces remain in the ledger.

## Newly verified affiliate route: AquaFunded
- Authenticated Gmail message from support@aquafunded.com, dated 11 Dec 2026, subject "Welcome to Our Affiliate Program", explicitly says "Your Affiliate Link" and provides both personal registration and checkout tracking URLs.
- Personal registration: https://trading.aquafunded.com/register?referral_id=fe60f3b7c43614058055
- Personal checkout: https://trading.aquafunded.com/checkout?referral_id=fe60f3b7c43614058055
- Existing Supabase affiliate record found (id 6522de51-20bb-46b4-a6f5-c467930c3553 in prior read; row already status approved). No duplicate record created.
- Official AquaFunded Help Center checked 13 Dec 2026:
  - 15% on each referred customer's first purchase for first USD 50,000 referred revenue; 20% thereafter; 5% on sub-affiliate referred revenue.
  - No repeat-purchase commission.
  - USD 100 minimum; first payout on demand at threshold, then every 14 days.
  - Under USD 1,000: BTC, ETH, USDC ERC20, LTC or USDT TRC20; USD 1,000 and above: Rise only. KYC required.
  - CFD/Forex and Futures share the affiliate commission/payout terms. AquaFunded site lists MT5, cTrader, TradeLocker and Match-Trader for CFDs; availability depends on account type.
  - Rules prohibit paid search on AquaFunded brand keywords, misleading claims, impersonation, self-referrals and account resale; disclose affiliate links.
  - Public affiliate tracking window was not stated. India-specific affiliate publisher/payout eligibility was not explicitly stated. Do not claim either.
- Official sources:
  - https://www.aquafunded.com/help/affiliates/affiliate
  - https://www.aquafunded.com/help/affiliates/affiliate-tiers
  - https://www.aquafunded.com/help/affiliates/affiliate-payouts
  - https://www.aquafunded.com/help/affiliates/affiliate-rules
  - https://www.aquafunded.com/help/affiliates/affiliate-apply
- No commissions, conversions or revenue confirmed.

## Customer acquisition
- Nasher Miles verified from Indian Retailer interview dated 12 Dec 2026 and official website.
- Signal: targets ₹180 crore current-year revenue; expanding physical retail and omnichannel; own website reported at around 6% of total sales; 2,000+ SKUs and 14 marketplace channels.
- Official site: https://nashermiles.com/
- Public contact route: https://nashermiles.com/pages/contact-us (general contact, not marketing consent).
- Deduplication checked: no existing Nasher Miles record. Added to Supabase as researched only; no outreach.
- Source: https://indianretailer.com/interview/retail-people/new-commerce/nasher-miles-target-rs-180-cr-revenue-year-aggressive-retail

## Website source update
- Added a new AquaFunded card to `vault.html` using the personal registration link issued in the 11 Dec affiliate welcome email.
- Card states 15%/20% first-purchase commission tiers, no repeat-purchase commission, USD 100 minimum, payout cadence/method, KYC and the explicit gaps: attribution window and India-specific affiliate payout eligibility are not publicly confirmed.
- Website source commit: `585ac570a1a081838398f328182b0e0512acc657`.
- Vercel deployment `dpl_6cU6gu4wdtnyuJQZSfE7T7qt67G4` is QUEUED. The live www Vault fetch still shows the prior page without AquaFunded. Do not call this change live until the deployment is READY and a fresh public fetch confirms the card.

## Monitoring and systems
- All four existing TinyFish monitors completed successfully, HTTP 200, 10 results each. No duplicate monitors created.
- New useful signals from D2C monitor: Nasher Miles growth/omnichannel interview. Other D2C hits were mixed/noise or not a better qualified route.
- MT5 technology monitor surfaced Match-Trader, Intivion/Altima CRM, and several infrastructure vendors; no new prospect inserted because the existing Match-Trader lead is already in the database and the remaining sources need vendor qualification.
- Affiliate monitor surfaced AquaFunded, now already represented in the affiliate ledger; no additional approved personal link discovered.
- Free-resource monitor results were mainly aggregator lists/social posts; no new provider benefit verified from first-party sources.
- TinyFish paid agent/deep-research/fast-pass and paid browser actions not used. No top-up or auto-reload.
- Supabase snapshot after insert: 69 prospects, 0 partner_leads, 18 outreach activities, 12 affiliate-link records, 0 Vault orders, 34 site events. Events are not unique visitors.
- Public www deployment latest READY commit 39c2d8cfc199cafbe2e75ee280a3a8f98aa40638; this run made no website source change. No new website release claimed.
- No checkout, payment, DNS, legal, credentials or account-provisioning changes.

## Next actions
1. Wait for CMC Funded response; no more follow-up now.
2. Wait for AIFO review and FundingTraders privacy-safe evidence decision.
3. Ask AquaFunded only if/when a practical India payout confirmation or attribution-window clarification becomes necessary; existing issued links and public terms are stored.
4. Keep Nasher Miles researched only; do not cold-email the general contact form.
5. Continue distinct, source-verified partner and buyer discovery; keep affiliate status separate from customer prospects.
