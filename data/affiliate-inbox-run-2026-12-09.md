# Affiliate & Inbox Operator — Run 15
Checked: 2026-12-09, 09:19 Asia/Kolkata

## Execution summary
- Read `docs/OPERATING-CONTROL.md`, `data/operating-state.json`, the latest affiliate/inbox report, ops report, monitor report and prospect fallback.
- Latest production commit at start: `214402fd6259c3afbf7e6c94b095ee7a150e2579`.
- Searched Gmail inbox, sent and all-mail with broad partner/application/referral terms and provider-specific terms. Inspected relevant full threads and current drafts.
- Queried Supabase prospect, partner, outreach, SaaS-lead, affiliate-link and order tables. The partner-lead and SaaS-lead queues are empty; the prospect pipeline and affiliate-link ledger remain active.
- No waitlist marketing, mass outreach, application forms, purchases, paid research, paid browser/agent actions, Firecrawl use, top-up or private dashboard sharing.

## Confirmed outbound and customer conversations
### GoGreen Charging India — reply sent
- Human reply from Sales Manager Mahendran requested a phone number.
- Sent a same-thread response asking to continue by email and requesting the specific public franchise journey/area to review. No personal phone number was disclosed.
- Gmail confirmed message ID `1a258ed9ed07e0de`, thread `1a198e4465c49f7e`.
- Removed the blank duplicate draft in the same thread after the confirmed send.
- Supabase outreach activity was recorded against prospect `e76b6d1d-3318-40e7-8719-8b76a456bbeb`; lead remains `replied`, not qualified or paid.

### CMC Funded — active B2B conversation
- Shahwaiz Anjum asked for a one-page outline on 8 Dec. The one-page discovery brief was sent in the original thread on 8 Dec; no further inbound reply was found after that send.
- No meeting time is confirmed. The outline proposes only a read-only exception/handoff discovery, explicitly disclaims existing CMC integration or production capability, and makes access/security review a feasibility gate.
- No additional message sent in this run.

### Other customer thread
- GoGreen's request for a phone number was not treated as permission to disclose private contact information. Email remains the channel until the user explicitly authorises sharing a number.
- No new genuine customer question requiring another routine factual answer was found.
- No new bounces this run.

## Provider-specific application decisions recovered
- **Tradeify:** official affiliate application rejection received 7 Dec from `affiliates@tradeify.co`. Status: rejected; no retry.
- **Zoho Affiliate:** rejection email from `affiliates@zohocorp.com` dated 10 Nov. It invites additional details if the applicant believes the decision should be reconsidered, but no verified audience or performance evidence exists to support an appeal. Status: rejected; no appeal sent.
- **SEQUIANT:** partner team sent a programme guide/company profile and application URL on 12 Nov. This is an invitation to apply, not approval, a commission agreement or a referral link. Application not submitted; guide remains to be reviewed.
- **FundedSquad:** application accepted; support redirected partnership questions to `partnerships@fundedsquad.com`. The support response does not confirm a personal referral URL. Reward-task submissions remain revision-required. No duplicate enquiry sent.
- **FundingTraders:** no reply to the 6 Dec privacy-safe evidence alternative. Existing follow-up already sent; no repeat.
- **FundingPips:** support confirms a personal link requires challenge purchase; the non-affiliate listing question remains referred to the affiliate portal. No challenge purchase or form submission.
- **FTMO:** approved, Global and US links issued by provider email. Verified Global URL: `https://join.ftmo.com/kMIKOFAkGqOWyiGsTBCh`; US-specific URL: `https://join.ftmo.oanda.com/kMIKOFAkGqOWyiGsTBCh`. Commission terms remain as recorded in the ledger; payout method/minimum still needs dashboard verification.
- **AWeber:** approved Advocate profile and unique URL `https://www.aweber.com/easy-email.htm?id=562146`. Official payout documentation says PayPal-only and USD 50 non-US minimum; India payment availability remains unverified, so it is not promoted as an India-verified earning route.
- **CMC Funded affiliate:** not applied; separate from the B2B discovery conversation. Public terms previously verified at 10% of eligible challenge order value, 30-day last-click attribution, monthly Impact.com payments; India eligibility and minimum payout remain unanswered.
- **Evercrest Funding / Clarity Traders / FundedNext:** researched or pending only; no personal Selene link and no approval.
- **IdentiQ:** latest December statement remains 0 clicks, 0 signups, ₹0 lifetime earnings and ₹0 payable; minimum payout ₹2,000.

## Partner links and earnings
- Only verified usable personal referral routes retained: FTMO Global/US and AWeber Advocate.
- FundedSquad candidate URL remains cleared from the affiliate URL field and unpublished pending dashboard-issued/provider-confirmed URL.
- No new partner approval, usable link, conversion or commission was confirmed.
- Confirmed affiliate commissions this run: USD 0.

## Customer and partner research
- Supabase prospect pipeline remains at 62 records; no new company was inserted from this run's monitor results.
- The D2C monitor surfaced Basil's reported ₹60 crore raise (Inc42, 9 Dec 2026) and repeated The Sweet Change/Blur signals. Basil's official contact/decision-maker route has not yet been qualified; no outreach or record insertion.
- The MT5 technology monitor surfaced Fivesocket, Techysquad, Tenaxcode and other vendors. No partner's official commercial contact and compatible scope were sufficiently verified to create a new partner lead.
- Affiliate monitor surfaced QATS, OctoFunded and Velaris Markets. They remain candidates only; country eligibility, platform fit and/or official partner terms need direct verification. No public promotion.
- Free-resource monitor returned mostly secondary directories/roundups; no new provider resource added.

## Supabase snapshot
- Prospects: 62
- Partner leads: 0
- Outreach activity: 17 (one confirmed GoGreen reply added)
- Affiliate links: 9
- Vault orders: 0
- Site events: 28 (not unique visitors)

## Monitor and website verification
- All four existing TinyFish monitors ran successfully; each returned 10 results and HTTP 200. No duplicate monitors created.
- No paid enrichment, Firecrawl, deep research, FastPass, metered browser/agent action or top-up used.
- Public `https://www.seleneetherealbutterfly.space/vault.html` fetched successfully. Live content shows the free browser-side risk snapshot, paid checkout paused, FTMO Global as approved, FundedSquad application accepted/link check pending, and AWeber payout-route caveat. No unverified FundedSquad URL is promoted.
- Latest Vercel production deployment: `dpl_5iZqoYhGJmwSDtQSa7uVn4KjV9SV`, READY, commit `214402fd6259c3afbf7e6c94b095ee7a150e2579`.
- No website source changes were needed in this run. Apex/www domain routing remains unchanged.

## Next actions
1. Await GoGreen's public journey/scope details; do not disclose a phone number without authorisation.
2. Await CMC Funded response to the already-sent one-page discovery brief.
3. Await FundedSquad's Partnerships Team response; restore a link only after dashboard/provider confirmation.
4. Await FundingTraders' response to the existing 6 Dec redacted-evidence proposal; no repeated follow-up.
5. Review the SEQUIANT partner guide before deciding whether an application is worthwhile; do not infer approval.
6. Verify AWeber's India payout route and FTMO's current dashboard payout minimum/method before making payout claims.
