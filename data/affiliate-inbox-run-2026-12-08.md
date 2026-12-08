# Affiliate & Inbox Operator — Run 14
Checked: 2026-12-08 09:41–09:45 Asia/Kolkata

## Execution summary
- Read the operating control document, operating state, 8 Dec free-funding/partner report, ops report, monitor report/status, seen-leads ledger and prospect fallback.
- Latest production commit at start: `7fd31e97e06511d7cf55e7c35702b55da6788d1e`.
- Searched Gmail inbox, sent and all-mail with broad affiliate/partner terms plus provider-specific searches; inspected matching threads and all current drafts. Recent inbox and application searches were reviewed, including FTMO, FundedSquad, FundingTraders, FundingPips, AWeber, Tradeify, CMC Funded and IdentiQ.
- No waitlist marketing, mass outreach, paid provider actions, application fees, account purchases, forms, or private-dashboard sharing.

## Inbox actions and incoming messages
### Confirmed outbound
- **1 message sent** in the existing CMC Funded thread to Shahwaiz Anjum, cc Christopher Cheverall.
- Subject: `Re: CMC Funded: scoped operational workflow discovery`.
- Gmail message ID: `1a253da9d8fc5612`; thread ID: `1a23b41e969be6c2`.
- The reply said Wednesday could work, asked for a suitable time and timezone, and offered a concise discovery outline. It did not commit to a meeting time or claim existing production integrations.
- Two duplicate CMC reply drafts were deleted after the send so they cannot be accidentally sent later.

### Incoming / provider decisions
- **CMC Funded:** Shahwaiz Anjum (Brand & Go-to-Market Lead) replied on 7 Dec that he was happy to arrange a call and asked whether Wednesday works. Our reply is sent; awaiting his time/timezone.
- **FundedSquad:** Daniel from Support redirected partnership enquiries to `partnerships@fundedsquad.com`. This is a routing response, not confirmation of the personal tracking URL or task evidence. No duplicate follow-up sent.
- **Tradeify:** affiliate application rejected by `affiliates@tradeify.co` on 7 Dec. Marked rejected; no reapplication.
- **FundingPips:** support's 5 Dec response says comparison/listing permission must go through the affiliate application portal and a personal referral link requires buying a challenge. No challenge purchased; listing remains paused.
- **FundingTraders:** no new reply to the privacy-safe follow-up sent 6 Dec. Too soon for another follow-up; wait.
- **IdentiQ:** December 2026 affiliate digest states 0 clicks, 0 referral signups, lifetime earnings ₹0 and payable balance ₹0; minimum payout ₹2,000.
- No new bounce was recorded in this run. Historical FundedSmart and OFunded bounces remain closed; no retry to those addresses.

## Partner status and verified terms
- **FTMO — approved, link issued.** Approval email dated 30 Nov provides Global and US-specific referral URLs. It confirms 8% on eligible first CFD product purchases, 10% on monthly Futures Evaluation subscriptions for up to 12 months and 5% on Futures resets. Global referrals may auto-approve after 14 days if the referred trader has not started trading; US has no refund wait. Exact payout minimum/method still needs dashboard confirmation. No conversions or commissions recorded.
- **FundedSquad — application accepted; personal URL NOT verified.** Official programme page lists recurring tiers of 8%, 10%, 12.5% and 15%, 90-day attribution, and monthly payout requests after reaching the minimum shown in the dashboard. Public terms do not establish a fixed payout minimum or method. Paid ads are allowed subject to no brand-keyword bidding or impersonation; self-purchases are prohibited. India eligibility is not explicitly confirmed. The candidate URL `https://fundedsquad.com/?squad=51121` could not be validated from the authenticated dashboard or provider confirmation. It was cleared from the Supabase affiliate_url field and remains unpublished. Only a dashboard-issued or provider-confirmed link can restore it.
- **AWeber — approved, link issued.** Advocate ID 562146; 30%-50% recurring commission tiers; 90-day cookie; official payout documentation says PayPal only and USD 50 minimum for non-US advocates. India-specific payment availability is not confirmed in the Advocate dashboard, so it remains unpromoted as a verified earning route.
- **FundingTraders — pending.** Official partner tiers remain 15% Starter, 20% Ambassador after 50 unique traders and 25% Verified Partner after 100 unique traders plus approval; 90-day rolling attribution, 7-day pending period, payout request from $100. India eligibility/payment method and acceptable redacted evidence remain unanswered. Last follow-up 6 Dec; no repeat.
- **FundingPips — paused.** No personal URL without purchasing a challenge. No purchase made; no commission tier or cookie duration verified.
- **CMC Funded affiliate programme — not applied.** Official page states 10% of eligible challenge order value, 30-day last-click attribution and monthly payments through Impact.com. Refunded/cancelled/test/self-purchases and paid-search sales using the brand are excluded. Mandatory affiliate disclosure; prohibited claims include live-account/payout guarantees and implying CMC Markets owns or guarantees the programme. India eligibility and minimum payout remain unanswered. This affiliate application is separate from the B2B discovery conversation.
- **Evercrest Funding — researched only.** India eligibility, exact tier thresholds, payout minimum and promotion restrictions remain unverified.

Official programme sources checked:
- FundedSquad: https://fundedsquad.com/partner and https://fundedsquad.com/affiliate-terms-of-use
- AWeber: https://docs.aweber.com/aweber-advocate-program/faq-customer-referral-program/how-do-i-get-paid and https://docs.aweber.com/aweber-advocate-program/faq-customer-referral-program/how-does-aweber-s-advocate-program-work
- CMC Funded: https://cmcmarketsfunded.com/affiliates/

## Qualified customer discovery
- Added **The Sweet Change** as a researched prospect after checking the 7 Dec Inc42 funding/backing signal, official company identity and official website.
- Supabase ID: `c78fb3d9-c6e0-46c5-bd7a-afcc482ff802`; fit score 68; status `researched`.
- Official site: https://www.thesweetchange.com/
- The official FAQ lists `orders@thesweetchange.com` for bulk/business product enquiries, not marketing/vendor pitches. It is not treated as consent. No email or form submitted. Current product pages appeared sold out in the site crawl, so stock state and contact fit must be checked before proposing any conversion audit.
- QUA's official PR page still lists placeholder `a@a.com`; excluded from outreach. Existing QUA record retained.
- CMC Funded remains `replied`; its new meeting thread activity was added to the outreach ledger.
- No new customer has been marked contacted or qualified beyond the verified CMC thread reply.

## Supabase snapshot after writes
| Table | Rows |
|---|---:|
| selene_prospect_pipeline | 62 |
| selene_partner_leads | 0 |
| selene_outreach_activity | 16 |
| selene_affiliate_links | 9 |
| selene_vault_orders | 0 |
| selene_site_events | 28 |

The 28 site events are not unique visitors. Vault orders remain zero. No commission or revenue is claimed.

## Monitor and website checks
- Four existing TinyFish monitors were run; each returned 10 results with HTTP 200. No duplicate monitors created.
- D2C monitor produced a fresh The Sweet Change signal and additional QUA/GIVA/Blur signals. MT5 technology monitor surfaced vendor candidates but no directly qualified partner contact. Affiliate monitor surfaced QATS/Crystal Ball-type candidates with eligibility/platform gaps; none promoted. Free-resource monitor surfaced mostly secondary roundups; no new resource added.
- TinyFish wallet: USD 2.021 at 2026-12-08 04:14 UTC; auto-reload unconfigured. No Deep Research, FastPass, paid browser/agent, Firecrawl or top-up used.
- Latest Vercel production deployment `dpl_6Y8ScXEJN69FU8XpBY483ifk6irb` is READY on commit `7fd31e97e06511d7cf55e7c35702b55da6788d1e`.
- Live `https://www.seleneetherealbutterfly.space/vault.html` was fetched successfully. It labels FundedSquad “Application accepted · Link check pending” and promotes no personal URL. FTMO is shown with its verified Global route; AWeber remains unpromoted pending India payout verification. Paid Vault checkout remains paused. No website source change was needed in this run.
- Apex/www routing mismatch remains an owner-approval issue; no DNS/domain changes.

## Next actions
1. Await CMC Funded's time/timezone response; prepare a one-page discovery outline only after the call is scheduled.
2. Wait for FundedSquad Partnerships to confirm the personal tracking URL and India eligibility; do not publish the candidate URL.
3. Wait for FundingTraders' response to the 6 Dec privacy-safe evidence alternative; no duplicate follow-up.
4. Verify AWeber's India payout method in the Advocate dashboard before promotion.
5. Continue researching distinct, official-source partner programmes and consented buyer leads. Keep The Sweet Change in researched status until a suitable vendor/marketing contact and current stock are confirmed.
