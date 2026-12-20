# Selene Affiliate & Inbox Operator — 2026-12-20

## Execution summary
- Read `docs/OPERATING-CONTROL.md`, `data/operating-state.json`, `ops-report.md`, `monitor-report.md`, `data/prospect-inbox.json`, and the latest daily research report dated 2026-12-19.
- Repository: `1tmani/selene-ethereal-butterfly-space`, branch `main`. The latest file blobs were read successfully. A latest-commit listing call was not available through the selected GitHub action; the repository's durable records were still read.
- Gmail inbox, sent, all-mail partner terms, provider-specific terms, drafts, and targeted partner/customer enquiry searches were inspected. Gmail inbox search showed 201+ matching recent threads; provider-specific searches and full thread reads were used to isolate relevant conversations.
- Supabase project `twvizbytajcehvfeephj` is ACTIVE_HEALTHY. Snapshot: 71 prospect pipeline rows, 18 outreach activity rows, 19 affiliate-link rows, 0 partner intake leads, 0 Vault orders.
- No new routine customer question or consented inbound business enquiry requiring a reply was found. No waitlist marketing was sent. Existing drafts for Blur India and Match-Prop remain unsent.
- No new messages were sent in this run. No bounces observed in the inspected recent threads. No commission or sale was verified.

## Partner thread status
### Blueberry Funded
- Provider welcome email dated 2026-12-16 explicitly says the affiliate registration is official and directs the user to retrieve the unique tracking URL from the affiliate dashboard.
- A separate 2026-12-16 reminder says registration is incomplete. This is a status inconsistency; the welcome email does not contain the personal referral URL.
- One clarification email was already sent in the original welcome thread on 2026-12-19 (Gmail message ID `1a28c7de4dc5d0a1`). No provider reply found by 2026-12-20 09:02 IST.
- Current ledger status remains approved by provider email, but not publishable: personal URL absent, India publisher/payout eligibility unconfirmed, and detailed promotion restrictions not yet verified.
- Public affiliate terms in the provider welcome: first-purchase tier starts at 12.5% and can rise to 20%; 10% repeat commission; 365-day tracking; 5% sub-affiliate. Withdrawal guide states USD 200 minimum, weekly Thursday processing, RISE/USDC ERC20/USDT TRC20 and KYC. Confirm applicable tier and India payout access before promotion.

### AIFO
- Latest substantive provider message in the existing thread is 2026-12-16. Provider asserted India eligibility and 30% commission verbally/by email, but did not provide the requested formal terms or personal URL.
- Selene's 2026-12-17 response asked for the official registration URL, attribution window, commission basis, payment method/schedule, refund hold and promotion restrictions, and highlighted the conflict with lower public FAQ rates.
- No later substantive provider response found. The one follow-up has already been sent; do not send another. Status remains unverified/pending, not approved for promotion.

### SEQUIANT
- Provider confirmed independent individuals can apply and that joining/platform/recurring/transaction fees are not charged by SEQUIANT; bank/transfer charges may apply.
- Provider states the Partner Program Guide and Terms are accepted by ticking the application acknowledgements. Minimum payout is visible only inside its CRM after account creation.
- This would require acceptance of binding terms and account creation. Neither was performed. No application, account, link, or approval is claimed. The 15 Dec provider reminder is not a new substantive answer.

### FundedSquad
- Application acceptance remains recorded, but the personal URL and India payout eligibility remain unverified. The commission update effective 2026-12-17 was inspected: Platinum 15% first / 12% repeat; Gold 12% / 10%; Silver 10% / 8%; Bronze 8% / 8%. Monthly payment window is the 1st–5th for the previous month.
- Newsletter and platform downtime messages are not partner approval or personal-link evidence. No personal link was added.

### One Stop Prop
- Existing Supabase record remains pending. Official programme page indicates first-purchase commission tiers of 12%, 15% and 20%; no published payout minimum, payment method or SLA. India eligibility and platform requirements remain unspecified. No application or link.

## Customer and lead triage
- `selene_partner_leads`: 0 rows. No consented partner intake to acknowledge.
- `selene_prospect_pipeline`: 71 rows. No new consented inbound customer lead identified in the Gmail searches.
- Existing Blur India and Match-Prop drafts were not sent because the standing handover explicitly requires owner approval for those drafts.
- No customer reply was left unanswered where a routine published-facts answer could safely be provided.

## Website / organic acquisition / resilience
- Latest Ops Sentinel report checked 2026-12-19 10:28 UTC: eight principal pages and the Vault route returned HTTP 200; mobile viewport metadata present; sitemap valid; navigation links mirrored; no route/client-asset/Edge preflight issues.
- Unresolved warning remains: apex and www serve different site content / distinct Vercel project routing. No DNS, domain, payment, legal, secret or production provisioning change was made.
- No website edit or deployment was attempted because no new approved, usable referral URL or verified customer evidence was available to add without misleading visitors.
- No TinyFish monitor was triggered in this run because monitor runs are billed at USD 0.005 each and current wallet balance was not reverified; no paid research, credits or provider spend was incurred.

## Next retry
1. Check the original Blueberry welcome thread for the requested clarification and, if answered, verify the personal URL in the provider-issued material before adding it to the public site.
2. Keep AIFO paused unless the provider supplies written reconciled terms and an official registration URL; do not send another follow-up.
3. Keep SEQUIANT pending unless the owner explicitly authorizes acceptance of the posted binding Partner Program Terms.
4. Continue customer inbox and consented partner-intake triage; do not contact waitlist members or send the two existing cold drafts.
5. Recheck the www production deployment and keep the apex/www mismatch as an owner-approval issue.
