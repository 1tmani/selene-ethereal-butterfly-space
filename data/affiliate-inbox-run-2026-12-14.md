# Affiliate & Inbox Operator — 14 December 2026

## Inbox review
- Read the operating-control protocol, durable state, latest ops/prop reports, 13 Dec affiliate report, fallback prospect inbox and latest GitHub commit (`f89e95d51975de678badecd4585f0a5f1f6a6615`).
- Searched Inbox (45-day window, latest 50 results), broad all-mail partner/application terms (90 days), provider-specific terms, Sent, 50 drafts, and a second provider-reply search after 12 Dec.
- No new genuine customer/buyer question requiring a reply was found. No waitlist marketing was sent.
- SEQUIANT's 13 Dec partner response was already answered by the account holder in the same thread on 13 Dec (message `1a26ecf52eb09267`). No newer SEQUIANT reply as of this run.
- No new CMC Funded, AIFO, Lumen Futures or FundingTraders response. Existing CMC follow-up from 12 Dec remains the one permitted follow-up; do not send another. GoGreen has not replied to the 9 Dec email-first scope request.

## Confirmed outbound this run
- **1 email sent**, same thread to `support@aquafunded.com`, subject “Re: Welcome to Our Affiliate Program”.
- Gmail confirmed message ID `1a272bcb9160ac09`, thread `1a266628211c1149`.
- Asked only for written confirmation of India-based affiliate publisher/payout eligibility and the tracking attribution window. Reported that the registration route works but the checkout route displays “Checkout is not available yet. Please contact Admin”. No commercial terms or promises made.
- No customer replies were sent because no new routine customer enquiry was found. No applications or forms were submitted.

## Affiliate link and partner status checks
- **AquaFunded — approved; registration link verified.** Authenticated welcome email dated 11 Dec contains a malformed HTML anchor whose href is a stringified array, so the email's click target is not usable as written. The individual registration URL was extracted from the message text and tested directly: it resolves to “Signup to Aquafunded” and preserves `referral_id=fe60f3b7c43614058055`. Use only `https://trading.aquafunded.com/register?referral_id=fe60f3b7c43614058055`. The separate checkout URL resolves but says checkout is unavailable; do not promote it. Official terms: 15% on each referred customer's first purchase up to USD 50,000 referred revenue, then 20%; 5% sub-affiliate revenue; no repeat-purchase commission; USD 100 payout minimum; first payout on demand, then every 14 days; crypto below USD 1,000 and Rise at/above USD 1,000; KYC. No public attribution window and no explicit India publisher/payout confirmation. One clarification sent; awaiting reply. No conversions or commissions.
- **FTMO — approved.** Personal Global link was fetched; it redirects to the official FTMO site while retaining the affiliate ID in the final URL. Existing approval and Global/US routing remain in the ledger.
- **AWeber — approval recorded, but tracking is not reverified.** Issued URL resolves to the AWeber landing page, but the final redirect drops the `id=562146` parameter. Treat attribution as unverified until the Advocate dashboard/provider confirms server-side capture. Not promoted on the site. India PayPal payout availability remains unconfirmed.
- **FundedSquad — application accepted, no usable personal link.** Affiliate URL remains null; no personal tracking URL is promoted.
- **SEQUIANT — new pending partner candidate.** Official email confirms independent individuals may apply in their own name, referral model keeps sales/delivery with SEQUIANT, and joining is free. Official Guide v3.2 (30 Nov 2026) lists 10% of net collected service fees and 20% of net collected SaaS fees for 12 months; accepted leads are protected for 90 days after prior consented CRM registration. India payout is by bank transfer; statement by the 3rd, invoice by the 5th, payment on the 7th of the month after client payment. Minimum payout is only specified in the signed agreement. Public Partner Terms v1.1 is explicitly draft/under legal review; signed Partner Agreement and NDA prevail. The account holder asked for the draft Agreement and NDA, minimum payout, and any recurring platform/transaction fees on 13 Dec. No application, acknowledgements, CRM account or lead registration submitted; no link or approval.
- **Velaris Markets — pending research candidate, not approved.** Official Refer & Earn Terms VMP-RE v1.4 dated 25 Nov 2026: 90-day cookie; challenge commission 10% Bronze, 12.5% Silver, 15% Gold on first purchase, with 10% on later purchases; Instant Accounts 10% first and later; USD 100 minimum, KYC before withdrawal, crypto only to an account/wallet in the partner's own name, and commissions approved 7 days after purchase. India is not named in the restricted-country list, but India publisher eligibility is not explicitly confirmed. Provider FAQ states the company is not licensed by a financial regulator and has no investor compensation scheme. No personal link, application or approval; do not promote pending risk and eligibility review.
- **AIFO** remains pending under review; no personal link. **Lumen Futures** remains not applied/not approved; India publishers were explicitly accepted in prior email, 30-day cookie, 10–15% by volume, USD 200 monthly payout via Rise, but Rithmic futures rather than MT5/XAUUSD.
- Existing affiliate ledger updated: AquaFunded link test and clarification; AWeber redirect issue; new SEQUIANT and Velaris pending records. Affiliate-link records now 14.

## Distinct partner/vendor research
- MT5/prop technology monitor surfaced TenaxCode and TeamForce Technologies. Official TenaxCode pages describe Forex CRM, white-label broker infrastructure and API-related services; TeamForce's official pages describe CRM integrations with MT4, MT5, cTrader and Match-Trader. These are technology-vendor candidates, not approved affiliate programmes; no commission or referral terms verified and no outreach sent.
- Existing Match-Trader/Match-Trade lead was deduplicated; no duplicate inserted.
- ATNirex surfaced in affiliate search, but the official material found did not establish complete current affiliate rates, payout threshold and India eligibility. Not added or promoted.

## Customer and lead triage
- Supabase: 69 prospect records, 18 outreach activities, 0 inbound partner leads, 14 affiliate-link records, 0 Vault orders, 34 site events. Site events are not unique visitors.
- D2C monitor returned a Freshleaf Tea funding headline from ByteWire, but the source was not independently verified through an official company source; not inserted as a qualified prospect.
- No public general contact was treated as marketing consent. No new buyer conversation or verified sale.
- Five historical delivery-failure/bounce threads appeared in the 14-day bounce search: BharatFunded (final failure 8 Dec), FundedSmart affiliate group (failure 6 Dec), OFP Funding (address not found 3 Dec), Leofins (address not found 1 Dec), and The Forex Funder (final failure 1 Dec). Do not retry these addresses without a verified alternative route. No bounce was observed for the AquaFunded message sent in this run.

## Monitors, site and resilience
- All four existing TinyFish monitors ran successfully, HTTP 200 with 10 results each. No duplicate monitors created; no paid Deep Research, FastPass, browser or agent actions used.
- D2C monitor: Freshleaf Tea and mixed/noisy signals; no new qualified company.
- MT5 monitor: TenaxCode, TeamForce, Intivion/Altima and Match-Trade signals; existing Match-Trader deduplicated.
- Affiliate monitor: Velaris Markets and ATNirex signals; Velaris official terms reviewed but not approved.
- Free-resource monitor: Spicrawl and assorted aggregators surfaced; no new first-party free offer verified.
- Public `www` Vault route fetched successfully on 14 Dec. It contains the AquaFunded card, verified personal registration URL, current commission/payout disclosure and explicit gaps for attribution window and India payout eligibility. The page still correctly says paid report saving is paused. Latest Vercel production deployment listed READY; no new website source change made this run.
- No payment, checkout, DNS, legal, secret, account-provisioning or customer-data changes.

## Next actions
1. Wait for AquaFunded's reply on India publisher/payout eligibility and tracking window; do not use its checkout URL.
2. Wait for SEQUIANT's signed Agreement/NDA, minimum payout and recurring-fee clarification before any application or acknowledgement.
3. Keep AWeber unpromoted until referral attribution and India payout route are confirmed.
4. Keep Velaris unpromoted pending India eligibility and risk review.
5. Continue one-time, evidence-led partner follow-ups only where due; keep customer and partner pipelines separate.
