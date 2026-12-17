# Affiliate & Inbox Operator — 2026-12-17

## Execution summary
- Latest commit read before work: 827b279e03d56ae9ae0dbc565a2e43fc1e4d88c0 (2026-12-16T14:41:06Z).
- Operating control, operating state, prospect inbox, monitor report and ops status reviewed.
- Gmail inbox, sent, provider-specific threads and drafts inspected. Four existing TinyFish monitors were run; all returned HTTP 200 with 10 results each.
- TinyFish wallet checked at USD 1.326 on 2026-12-17T03:52:39Z; auto-reload unconfigured. Four monitor runs cost USD 0.020. No paid research, browser/agent steps, top-up or auto-reload.
- No new customer/business consented replies identified. No waitlist marketing sent. No bounces identified in the inspected partner threads.

## Gmail action confirmed
- One same-thread reply sent to Isaac at AIFO after his 16 Dec message. Message ID: 1a28221cc51ccf7b; thread ID: 1a25efc66807420b.
- Reply acknowledges the provider's stated India eligibility, headline 30% commission, 10% community discount and USD 100 minimum; asks for tier qualification, attribution, payout method/schedule, hold/refund terms and promotion restrictions. It flags the discrepancy with AIFO's public tier ladder. No call, Telegram move, application, account creation or agreement.
- FundingPips notification received 17 Dec is only an Intercom portal link, not the actual support answer. No answer was inferred or sent.
- FundedSquad official affiliate commission update received 16 Dec, effective 17 Dec 12:00 UK: Platinum 15% first/12% repeat; Gold 12%/10%; Silver 10%/8%; Bronze 8% all orders. Monthly payments between 1st and 5th for prior month earnings. Dashboard minimum and payout methods remain unknown. Personal tracking URL and India eligibility remain unverified.
- FTMO and FundedNext free-trial/account notifications are not affiliate approvals. No customer replies needing action found.
- Existing drafts were inspected; no drafts were sent or duplicated.

## Partner ledger updates
- Supabase `selene_affiliate_links`: AIFO row updated with provider email confirmation of India participation, stated 30%/10% discount and $100 threshold; official page's tier ladder and official FAQ's attribution/refund/KYC conditions recorded. Status remains pending because Selene's personal link/approval, exact applicable tier, attribution period, payout rails/timing and promotion rules are not complete.
- Supabase FundedSquad row updated with the new commission tiers and monthly payment window. Status remains pending; no personal URL, India eligibility, payout threshold or method verified.
- Official AIFO sources checked: https://aifo.com/affiliate and https://aifo.com/faq/what-are-the-rules-and-policies-of-the-affiliate-program/
- Official OctoFunded sources checked: https://octofunded.com/affiliates and https://octofunded.com/legal/terms. Affiliate page states free join, 30% of amount paid on every sale, 10% buyer discount, 60-day referral window, 14-day hold, $50 minimum and Friday USDT requests. Terms list restricted countries and India is not named in the displayed list, but this is not a specific written India affiliate-publisher confirmation. Account creation is required; no account/application/link created. Remains unapproved/unpromoted.
- AquaFunded remains not promoted: India affiliate participation confirmed and personal registration URL resolves, but attribution window remains pending and checkout route previously returned unavailable. Do not publish as usable until that gap is closed.
- FTMO Global remains the only fully usable, verified approved referral route in the durable state. AWeber's India PayPal payout and tracking remain unresolved.

## Customer research
- Four monitor results included a new SOLARA funding signal. Official Faering Capital release (15 Dec 2026) confirms $27m first institutional round, FY26 revenue ₹110.5 crore (+170% YoY), and 35–40% of sales through SOLARA's own website/app, with planned category, manufacturing and retail expansion.
- Official SOLARA storefront and B2B contact page verified: https://www.solara.in/ and https://www.solara.in/pages/contact-us. B2B contact published: rafi.ahmed@solara.in. Duplicate check returned zero existing SOLARA records.
- Added SOLARA / Win The Buy Box Private Limited to Supabase `selene_prospect_pipeline` as researched (ID 5ca7ede1-551b-4e44-88c5-e0046497f161). Public business contact is not marketing consent; no outreach sent.
- Plush Miles appeared in monitor results but was not added: public contact found is general/customer contact, not a clearly relevant B2B route.

## Website / conversion and resilience
- Live www homepage, /vault.html and /business.html fetched successfully. Current public content labels paid Vault report saving as paused and the free browser calculator as available; no payment or order claim made.
- /vault.html currently still displays AquaFunded and FundedSquad cards with stale/insufficiently qualified wording, and /business.html displays AWeber as an approved affiliate despite unresolved India payout and redirect tracking. These are content accuracy issues to correct before further promotion. No production edit or deployment made in this run.
- Existing ops report (checked 16 Dec) shows www primary pages and assets HTTP 200 with no page issues; apex and www serve different content. No DNS/domain changes made.
- Supabase snapshot after inserts/updates: prospects 71, partner leads 0, outreach 18, affiliate-link rows 14, site events 38, Vault orders 0. Site events are not unique visitors. No new customer sales or affiliate commissions verified.

## Next actions
1. Await AIFO response to today's same-thread terms request; do not send another follow-up until a reasonable interval passes.
2. Confirm AIFO tier and attribution/payout/promotion details; require personal dashboard URL before promotion.
3. Keep FundedSquad link and offer unpublished until tracking, India eligibility and payout minimum/method are verified.
4. Ask AquaFunded for attribution and a working purchase/checkout route before publishing.
5. Correct stale affiliate status copy on Vault/Business pages and verify deployment when deployment capacity is available; do not change DNS.
6. Keep SOLARA researched only; no cold outreach without consent or owner approval.
7. Follow the FundingPips Intercom link only if authenticated access is available; the email notification itself contains no answer.
