# Selene Affiliate & Inbox Operator — 18 December 2026

## Execution summary
- Gmail areas inspected: inbox, sent, all mail, drafts; broad keyword and provider-specific searches included FundedSquad, AquaFunded, AIFO, FundingTraders, FundingPips, FTMO, Tradeify, Upcomers, IdentiQ and other known providers.
- Messages sent by this run: **0**. No customer reply or consented inbound business enquiry required a response. No waitlist marketing sent.
- New customer replies: **0**. New website/customer enquiries surfaced in Gmail: **0**.
- Supabase: 71 prospect records, 18 outreach activity records, 17 affiliate-link records after this run's three additions, and 0 partner-intake leads.
- No partner-related delivery failure found after 5 Dec 2026. Historical failures remain: FundedSmart group alias (5 Dec), partners@ofunded.com (3 Dec), partners@leofins.com (1 Dec). Do not reuse these routes without re-verification.
- Existing Match-Prop draft remains unsent. A Blur India draft was not found by Gmail's draft search; no replacement draft was created. No draft was sent.

## Partner status changes and confirmations

### AquaFunded — approved; India participation confirmed
- Authenticated affiliate welcome email (11 Dec) supplies personal registration URL: https://trading.aquafunded.com/register?referral_id=fe60f3b7c43614058055. The route resolves and preserves the referral parameter.
- Provider support explicitly confirmed on 14 Dec that India is eligible to participate in the affiliate programme.
- Official programme page: https://www.aquafunded.com/refer-earn
- Published terms checked: https://www.aquafunded.com/help/affiliates/affiliate and https://www.aquafunded.com/help/affiliates/affiliate-payouts
- Commission: 15% on the first USD 50,000 referred revenue, then 20%; 5% sub-affiliate revenue; commission is on the referred customer's first purchase only. USD 100 minimum; first payout on demand, then every 14 days; crypto below USD 1,000 and Rise from USD 1,000; KYC.
- Remaining gaps: attribution window is still with the back office; India-specific payout-rail availability is not separately confirmed. The distinct checkout URL from the welcome email is unavailable ("Checkout is not available yet. Please contact Admin"). Do not use it. Only the verified registration route is linked on the site.
- One same-thread clarification was already sent 14 Dec. No second follow-up sent.

### FundedSquad — application accepted; personal link still unverified
- Official acceptance email: 2 Dec. Existing follow-up to partnerships@fundedsquad.com was sent 5 Dec asking for personal URL, India eligibility, payout minimum/method and terms. No direct answer to that request found.
- Official broadcast received 16 Dec, effective 17 Dec 2026 12:00 UK: Platinum 15% first / 12% repeat; Gold 12% / 10%; Silver 10% / 8%; Bronze 8% on all purchases. Monthly payments between the 1st and 5th for prior month-end commissions.
- Public programme terms list 90-day attribution. Dashboard minimum, payout method and India eligibility remain unconfirmed. No personal link verified; do not publish the candidate URL or claim approval of a tracking route.
- No second follow-up sent because one follow-up already exists and the 16 Dec message was a general commission announcement, not a response to the outstanding link request.

### AIFO — pending; commission conflict unresolved
- Provider messages on 15–16 Dec say India participation is eligible and state 30% commission, 10% community discount and USD 100 minimum.
- Public programme page https://aifo.com/affiliate and FAQ https://aifo.com/faq/what-are-the-rules-and-policies-of-the-affiliate-program/ describe a 10–30% tier ladder, with 30% only at the highest published sales tier. The email does not establish that 30% applies to Selene.
- No personal referral URL, payout rail/schedule, attribution window or complete promotion restrictions verified.
- Owner already replied on 17 Dec asking for the official registration URL and written confirmation of the rate, payout, attribution and promotional rules. Await that response; do not apply or promote.

### FundingTraders — pending partner review
- Partner reply on 1 Dec requested one continuous screen recording of public channels and private affiliate dashboards.
- Owner replied 6 Dec offering public-channel overview and redacted evidence, and asked for India eligibility, commission, attribution, payout and promotion restrictions. No further substantive reply found.
- Do not share unrestricted private dashboard recordings or third-party account data. No link or approval.

### IdentiQ — email claims approval, but no usable referral route
- 3 Nov email says affiliate application approved, gives a 30% one-time commission claim and referral code IDQ2AW5P. The referral URL and dashboard URL in the email both point to localhost:3000 and are unusable.
- Public product pages https://identiq.in/ and https://saurabhdey.in/identiq verify the product/founder, but no public affiliate terms or live tracking URL were found.
- Added to the ledger as **pending**, not approved for promotion. Email contained a temporary login credential; it was not used, copied or added to the ledger. Request a secure live link and written terms before any use.

### FundedTick — new pending opportunity
- Official referral page: https://fundedtick.com/referral/
- Official terms: https://fundedtick.com/terms/
- Published referral terms: 15% first-purchase commission initially, rising to 20% at 100–499 paying referrals and 25% at 500+; only each referred trader's first challenge counts. 30-day signup window on the same browser; 14-day hold; USD 5 minimum; crypto payout only; cancelled purchases during the hold earn nothing; self-referrals and existing customers excluded.
- The page says no purchase is required, but the personal link is issued only after creating a trader-panel account and accepting referral terms. No account created and no terms accepted. India-specific eligibility and complete promotion restrictions are not explicit. Added as **pending**, no link to publish.

### Tradeify — rejected
- Official rejection email received 7 Dec. No reason supplied; no link or approved status. Added to the ledger as rejected. No follow-up sent.

## Website and conversion
- Updated `vault.html` to reflect AquaFunded's provider-confirmed India participation, distinguish the unconfirmed India payout rails, and state that only the registration link is usable while the separate checkout route is unavailable.
- Git commit: `1c250d9ac9ceb9e1f3e13ece04694f834443dbbe`.
- Correct production project deployment: `dpl_Eq1idXgpF3DjFX6oUiEbN54g3G34`, state **READY**, with alias `www.seleneetherealbutterfly.space`.
- Public `https://www.seleneetherealbutterfly.space/vault.html` fetched after deployment and the updated copy was confirmed live.
- Paid Utility Vault checkout remains paused as the page states. No sale, referral conversion or commission is recorded.

## Research monitors and resilience
- All four existing TinyFish monitors were checked/run; no duplicate monitors created. Current wallet check showed USD 1.286 and auto-reload unconfigured. No top-up, paid browser, agent, deep research or FastPass used.
- New affiliate research from FundedTick was verified using its own public pages. New D2C/news signals were treated as raw research only; no company was promoted to qualified or contacted without an appropriate consented route.
- No DNS, payment, legal-term, account-provisioning or credential changes were made.

## Next retry
1. Wait for AquaFunded back-office response on attribution.
2. Wait for FundedSquad dashboard-issued personal URL, India eligibility and payout minimum/method.
3. Wait for AIFO's written personal link and resolution of the commission-tier conflict.
4. Wait for FundingTraders' response to the redacted-evidence proposal.
5. For IdentiQ, require a live referral destination and written terms; never use the localhost link or temporary credential.
6. For FundedTick, verify India eligibility and promotion restrictions before any application or account/terms acceptance.
