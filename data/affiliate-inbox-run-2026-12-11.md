# Affiliate & Inbox Operator — Run 17
Checked: 2026-12-11, 09:26 Asia/Kolkata

## Handover
- Read docs/OPERATING-CONTROL.md, data/operating-state.json, latest affiliate report, ops-report.md, monitor-report.md and latest commit a7faab8d0e0f41e96d45e56a768be27308faf733.
- Searched Gmail inbox, sent, all mail, broad affiliate/application terms, provider-specific terms, customer/franchise enquiries and drafts. Retrieved full threads for Lumen Futures, AIFO, CMC Funded, GoGreen Charging, FundedSquad, FundingTraders and FTMO.
- Supabase prospect, partner and affiliate ledgers inspected. Partner leads table remains empty; affiliate ledger is used for provider status. No waitlist marketing.

## Confirmed outbound
1. AIFO — replied in the existing thread to Isaac (isaac@aifo.com), Gmail message ID 1a2634004e24ad26, thread 1a25efc66807420b. Asked for partnership scope and all eligibility, commission, attribution, payout, promotion and approval details in writing. Did not move to Telegram.
- No other email sent. No bounces observed in this run.
- Lumen Futures had an unsent draft promising to submit an application and create an account. Deleted that draft because account creation/application submission requires explicit user approval. No application or account created.

## New incoming partner findings
### Lumen Futures — pending, no personal link
- Affiliate team email dated 10 Dec: India publishers accepted; 30-day cookie; USD 200 payout minimum; monthly settlement; Rise supports India. First Rise payout requires account setup and identity verification.
- Commission: 10% for referrals 1–50; 12% for 51–150; 15% from 151 onward. Applies to each referred purchase, including resets and additional accounts. Calculated on amount paid after discounts; refunded/charged-back purchases reverse commission.
- Prohibited: self-referrals, household farming, coupon-site arbitrage, paid search on Lumen brand/product terms, unsolicited email, bulk DMs, spam, incentivised traffic, misleading or guaranteed profit/income/pass claims, invented rules/pass rates/payout proof. No giveaway, points, raffle, credit, discount or rebate conditioned on proof of Lumen purchase or payout without written agreement.
- Platform is Rithmic futures, not MT5/XAUUSD. No application submitted, no approval, no personal URL/code. Lumen requires application and same-email account creation before review; user approval required before either.
- Official sources: https://lumenfutures.com/help/en/affiliates/affiliate-commissions ; https://lumenfutures.com/help/en/affiliates/affiliate-rules ; https://lumenfutures.com/affiliate-terms ; https://lumenfutures.com/help/en/affiliates/affiliate-payouts
- Updated existing Supabase Lumen record with full terms and gaps; status remains pending, affiliate_url null.

### AIFO — under review / new strategic conversation
- Support email 10 Dec says application remains under review and expedited processing was requested. Not approval.
- Isaac (aifo.com) emailed 10 Dec proposing a strategic partnership discussion and requested Telegram contact. Replied by email on 11 Dec asking for written scope, India eligibility, exact commission/attribution/payout, promotion restrictions and official application/link issuance.
- Added separate AIFO pending record to selene_affiliate_links with no URL. No account, application or Telegram contact.
- Earlier public affiliate claims of 15%, 25%, up to 38% lifetime are unverified tier claims, not approved terms.

## Other provider status checks
- FTMO: approval and Global/US links rechecked in original 30 Nov email. Global URL https://join.ftmo.com/kMIKOFAkGqOWyiGsTBCh ; US URL https://join.ftmo.oanda.com/kMIKOFAkGqOWyiGsTBCh . Affiliate code kMIKOFAkGqOWyiGsTBCh applies currently to Futures only. Dashboard payout method/threshold still requires verification.
- AWeber: approved and unique referral link exists; India payout availability still unresolved.
- FundedSquad: application accepted; personal URL remains unverified; no URL published.
- FundingTraders: no response to 6 Dec privacy-safe evidence alternative; no repeated follow-up.
- CMC Funded: no reply after one-page discovery brief sent 8 Dec; no duplicate follow-up.
- GoGreen Charging: no new response after 9 Dec clarification; no duplicate follow-up.
- Tradeify rejection recovered again (7 Dec); no reapplication.
- Goat Funded Trader replied 28 Nov that it has no plans requiring no purchase; no qualifying free challenge.
- AIFO prior support response (10 Dec) confirms under review, not approved.

## Customer inbox
- No new genuine customer reply requiring a routine answer was found. GoGreen and CMC threads contain prior replies already answered.
- No waitlist marketing. No customer bounces observed.

## New prospect discovery
Four existing TinyFish monitors were run; all returned HTTP 200 with 10 results each.
- D2C monitor: The Healthy Binge seed funding ₹7.5 crore reported 10 Dec; official store verified. Added as researched only, no qualified marketing contact.
- D2C monitor: Freshleaf Tea seed round (amount undisclosed) reported 10 Dec; official store and contact page verified. Public email is customer support only; not used for outreach.
- Supabase deduplication returned no existing matching records before insertion. New records: The Healthy Binge b5975fe7-f4c3-472f-95ca-655cde100de3; Freshleaf Tea d9e6a739-bd34-4c2c-8ca1-d6c13d018fb7. Both status researched.
- Sources: https://www.indianretailer.com/news/funding-alert-healthy-binge-secures-rs-75-cr-expand-millet-based-snacking-business ; https://www.healthybinge.co.in/ ; https://indianretailer.com/news/funding-alert-freshleaf-tea-secures-seed-funding-expand-d2c-operations ; https://www.freshleaftea.in/
- MT5 monitor surfaced software vendors and Velaris Markets. Velaris official FAQ confirms MT5 and an affiliate/IB programme but exact commission calculation is governed by the agreement accepted on joining; no commission, attribution or payout figures were verified. Not added/promoted pending official partner terms. Official FAQ: https://velarismarkets.com/faq.html
- Free-resource monitor returned mostly aggregator lists and AWS free tier. No new provider resource added without provider-side quota verification.

## Supabase snapshot
- Prospects: 67
- Partner leads: 0
- Outreach activity: 17
- Affiliate-link records: 11 (includes pending programmes with no personal URL; not 11 approved links)
- Vault orders: 0
- Site events: 30 (events, not unique visitors)
- AIFO pending record inserted; Lumen terms updated. No commissions or customer sales recorded.

## Website / deployment / resilience
- Latest production deployment returned READY for commit a7faab8d0e0f41e96d45e56a768be27308faf733. This commit changes the ops report, not website source; it is not evidence of a new design rollout.
- Latest ops report (10 Dec) reports 200 for primary routes including /vault.html, valid sitemap and mobile viewport metadata; it flags apex/www routing mismatch. No DNS changes.
- No website source change this run. No payment, checkout, legal, domain or provisioning changes.
- Four monitors cost USD 0.020 total at USD 0.005 each. No paid research, browser/agent actions, Firecrawl, top-up or auto-reload.

## Next actions
- Wait for AIFO written terms/decision and Lumen application decision; do not create account or submit forms without approval.
- Wait for CMC/GoGreen/FundingTraders replies; do not send repetitive follow-ups.
- Verify FundedSquad dashboard-issued personal URL and India eligibility.
- Verify FTMO dashboard payout method/threshold.
- Qualify commercial contacts for Healthy Binge and Freshleaf before any outreach.
