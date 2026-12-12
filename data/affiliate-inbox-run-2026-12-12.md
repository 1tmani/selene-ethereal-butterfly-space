# Affiliate & Inbox Operator — Run 18

Checked: 2026-12-12, 09:06 Asia/Kolkata

## Handover and coverage
- Read `docs/OPERATING-CONTROL.md`, `data/operating-state.json`, latest affiliate report (`data/affiliate-inbox-run-2026-12-11.md`), `ops-report.md`, `monitor-report.md`, and latest commit `0634d867ba2d574e67c41196924e64cc8c86b9ed`.
- Searched Gmail inbox (14 days), all mail/provider terms (180 days), consented customer/partner terms (30 days), sent (2 days), bounces (2 days), and listed 50 drafts. Read full threads for Lumen Futures, AIFO, CMC Funded, GoGreen Charging, FundedSquad and FTMO.
- Queried Supabase prospect, partner, outreach, affiliate, Vault order and site-event tables.
- Ran all four existing TinyFish monitors. Each returned HTTP 200 and 10 results.

## Confirmed outbound
1. CMC Funded — one-time follow-up in original thread to Shahwaiz Anjum (`S.Anjum@cmcmarkets.com`). Asked whether the one-page discovery outline sent 8 Dec was received and offered a short call to identify one recurring exception case and assess read-only feasibility. No price, delivery date, integration or commercial promise.
   - Gmail message ID: `1a26853979c498f4`
   - Thread ID: `1a23b41e969be6c2`
   - Gmail send response confirmed message ID and thread.
- No other message sent in this run.
- No new bounce in the last 2 days. An older permanent BharatFunded failure from 8 Dec remains in history; do not retry that address.
- No waitlist marketing sent.

## Incoming and partner status
### Lumen Futures — pending application, no personal link
- Latest reply (10 Dec) confirms India publishers accepted; 30-day cookie; monthly payout; USD 200 threshold; Rise supports India; first Rise payout requires account setup and identity verification.
- Commission: 10% for referrals 1–50, 12% for 51–150, 15% from 151 onward; applies to each qualifying purchase, resets and additional accounts. Commission is on paid amount after discounts; refunds/chargebacks reverse commission.
- Restrictions: no self-referrals/household farming/coupon arbitrage, paid search on brand/product terms, unsolicited email, bulk DMs, spam, incentivised traffic, misleading/guaranteed profit/income/pass claims, fabricated rules/pass rates/payout proof; no purchase/payout-conditioned giveaways, raffles, points, credits, discounts or rebates without written permission.
- Rithmic futures product, not MT5/XAUUSD. Application and same-email account creation required before review. Not submitted; no approval or personal URL.
- Official sources: https://lumenfutures.com/help/en/affiliates/affiliate-commissions ; https://lumenfutures.com/help/en/affiliates/affiliate-rules ; https://lumenfutures.com/affiliate-terms ; https://lumenfutures.com/help/en/affiliates/affiliate-payouts

### AIFO — under review
- Support's 10 Dec reply says application remains under review and expedited processing was requested.
- Isaac's strategic partnership email was answered 11 Dec by email, requesting written scope and complete India, commission, attribution, payout, promotion and approval details. No Telegram contact, account creation, approval or personal URL.

### FundedSquad — accepted, personal URL unverified
- Acceptance email is genuine, but support redirected partnership questions to partnerships@fundedsquad.com.
- Reward tasks (trade win card, CEO/COO follows, genuine experience) were marked for revision on 5 Dec. User asked for clarification; support response merely said details were in the original email. No fabricated experience posted.
- Candidate URL `?squad=51121` remains unverified and absent from Supabase affiliate_url/public referral use.

### FTMO — approved
- Original 30 Nov approval thread rechecked. Affiliate dashboard profile exists; Global and US-specific URLs issued:
  - https://join.ftmo.com/kMIKOFAkGqOWyiGsTBCh
  - https://join.ftmo.oanda.com/kMIKOFAkGqOWyiGsTBCh
- Code `kMIKOFAkGqOWyiGsTBCh` currently applies to FTMO Futures only and is not a discount code. Entry commission and payout rules remain as previously recorded in the ledger.

### AWeber — approved, India payout unresolved
- Personal Advocate URL remains in Supabase; PayPal-only payout and USD 50 non-US minimum are published, but India payment eligibility is not confirmed.

### Other
- FundingTraders: waiting for response to privacy-safe public-channel overview/redacted evidence alternative; no repeat follow-up.
- CMC Funded: one-page outline sent 8 Dec; one follow-up sent 12 Dec; awaiting response. Not an affiliate approval.
- GoGreen Charging: 9 Dec clarification sent after Sales Manager asked for phone number; no new response.
- Tradeify and Zoho Affiliate rejected; no retry.
- FundingPips paused; personal link requires challenge purchase.

## Customer triage
- No new genuine routine customer question requiring a direct answer was identified.
- GoGreen's prior enquiry has already been answered in-thread; no duplicate.
- No waitlist marketing.
- Fifty drafts were listed; older partner drafts and generic `recipient@example.com` placeholders remain. No draft was sent or deleted in this run.

## New prospect research
- D2C monitor surfaced Frido's ₹250 crore funding announcement. Official source: https://indianstartupnews.com/funding/consumer-health-brand-frido-raises-rs-250-crore-to-expand-manufacturing-rd-and-brand-stores-12898614 (published 11 Dec 2026).
- Official site: https://myfrido.com/ ; contact page: https://myfrido.com/pages/contact. The published contact is customer support only, not a marketing/partnership route. No outreach sent.
- Supabase deduplication returned no existing Frido record. Added as `researched`, fit score 58, ID `602e9841-4be5-4c47-bda8-8b92d3ef3e3c`. Must find a corporate/B2B commercial contact before any approach.
- Other monitor results were reviewed; no additional candidate had a verified commercial contact and sufficient fit to add.

## Website correction
- Public www homepage and Vault were fetched successfully before source correction. Homepage still contained an unverified FundedSquad tracking URL and incorrectly called it an active Selene partner link.
- Updated `index.html` to:
  - state FTMO is the only approved prop affiliate partner (Global and US routes);
  - label FundedSquad application accepted / personal link pending verification;
  - replace `https://fundedsquad.com/?squad=51121` with the official non-tracking competition URL;
  - correct affiliate disclosure and competition CTA.
- Commit: `08d60f5ff859290dbcec1fb56488bec349cf5fcd`.
- Vercel deployment `dpl_5tVbefRsRHuiw5sNeQxqpfXVmAHw` is BUILDING at check time. Previous production deployment is READY on commit `0634d867ba2d574e67c41196924e64cc8c86b9ed`. Do not claim the correction is live until deployment reaches READY and public www is fetched again.
- Vault live route still shows FundedSquad as application accepted/link check pending, AWeber payout route pending, and paid report saving paused.

## Supabase snapshot after run
- Prospects: 68
- Partner leads: 0
- Outreach activity: 18
- Affiliate-link records: 11 (includes pending programmes; not 11 approved links)
- Vault orders: 0
- Site events: 33 (not unique visitors)

## Cost and integrity
- Four existing TinyFish monitors succeeded; no new monitors created.
- No Deep Research, FastPass, paid browser/agent actions, Firecrawl enrichment, wallet top-up or auto-reload.
- Confirmed outbound this run: 1.
- Bounces this run (last 2 days): 0.
- New approved affiliate links: 0.
- Verified affiliate commissions: USD 0.
- Verified customer revenue: USD 0.

## Next actions
1. Check CMC Funded response to the 12 Dec follow-up; do not send another unless a reply or new reason exists.
2. Await Lumen application decision only if user explicitly authorises account creation/application.
3. Await AIFO written terms and FundingTraders evidence alternative.
4. Obtain FundedSquad dashboard-issued personal URL or keep link unpublished.
5. Find Frido's official corporate/B2B contact; do not use customer support for a sales pitch.
6. Recheck Vercel deployment `dpl_5tVbefRsRHuiw5sNeQxqpfXVmAHw` and fetch public www homepage after READY.
