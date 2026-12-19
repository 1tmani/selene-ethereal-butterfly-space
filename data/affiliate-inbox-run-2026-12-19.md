# Selene Affiliate & Inbox Operator — 2026-12-19

## Run summary
- Repository handover read: `docs/OPERATING-CONTROL.md`, `data/operating-state.json`, the latest available daily report, and latest commit `243742ea67a7022e4c08ed433809c2afb2a58a65`.
- Gmail inspected across recent all-mail, inbox, sent, provider-specific searches and drafts. Broad recent inbox search and provider-name searches were run; full threads were opened for material partner replies.
- Supabase project `twvizbytajcehvfeephj` is ACTIVE_HEALTHY. Partner intake queue: 0 total records, 0 consented waiting. No waitlist marketing sent.
- No genuine new customer enquiry/reply requiring a response was identified in the inspected recent inbox results. No duplicate or unsolicited customer email was sent.

## Confirmed Gmail action
- **1 message sent**, same-thread reply to Blueberry Funded's 16 Dec affiliate welcome:
  - Subject: `You're in – welcome to Blueberry Funded Affiliates!`
  - Thread: `1a27e764fcf14766`
  - Sent message ID: `1a28c7de4dc5d0a1`
  - Asked whether the profile is fully approved despite a separate incomplete-registration reminder, whether India publishers can participate and receive RISE/crypto payouts, and for the personal tracking URL plus account-specific commission/attribution/restrictions.
  - No terms accepted, account login performed, credentials shared or link published.
- No other outbound messages sent. No bounces observed in this run.

## Partner findings and ledger
### Blueberry Funded
- Provider email on 16 Dec explicitly states: “You're officially a Blueberry Funded affiliate.” A separate same-day reminder says registration is incomplete, so status needs reconciliation.
- Official public affiliate page/help centre:
  - First-purchase tier: 12.5% for 0–25 referrals; 15% for 26–75; 17.5% for 76–150; 20% at 151+ (current page advertises up to 20%).
  - Repeat commission: 10%; public tracking cookie: 365 days.
  - Payout minimum: USD 200; weekly Thursday processing. Help centre says RISE or cryptocurrency; dashboard withdrawal guide lists RISE, USDC ERC20 and USDT TRC20, with KYC.
  - Public help centre does not explicitly confirm India publisher eligibility or India payout availability.
  - Personal tracking URL is available in the affiliate dashboard, but the welcome email contains no unique URL. No URL could be verified without dashboard access.
  - Required platform and complete marketing restrictions remain unverified.
- Supabase ledger now records Blueberry Funded as **approved** based on the provider welcome email, with `affiliate_url = null`. Do not promote until India eligibility, personal URL and restrictions are confirmed.
- Official sources:
  - https://blueberryfunded.com/affiliate/
  - https://help.blueberryfunded.com/en/articles/9714099-do-you-have-an-affiliate-program
  - https://help.blueberryfunded.com/en/articles/15006680-understanding-your-affiliate-dashboard
  - https://help.blueberryfunded.com/en/articles/9789435-how-do-i-withdraw-my-affiliate-commissions
  - https://help.blueberryfunded.com/en/articles/9563855-how-often-can-i-withdraw-my-affiliate-commissions

### FundedSquad
- Official support email dated 16 Dec announces new rates effective 17 Dec 2026, 12:00 UK:
  - Platinum: 15% first / 12% repeat.
  - Gold: 12% first / 10% repeat.
  - Silver: 10% first / 8% repeat.
  - Bronze: 8% all purchases.
- Applies to every referred order including repeat orders. Previous rates apply only to orders before the effective time. Payment is monthly between the 1st and 5th for the prior month.
- Dashboard minimum, payout method, India eligibility and a usable personal link remain unconfirmed. Existing application acceptance is not enough to promote a link. No response sent because the latest email was an informational terms update, not a customer question.

### AIFO
- Latest provider reply (16 Dec) confirms India partners are eligible, states 30% commission, 10% community discount and USD 100 minimum.
- Public FAQ has a conflicting tier schedule: 10%, 15%, 20%, 25%, 30% only at the highest Legend tier. Attribution, payout method/timing, hold/refund rules and prohibited claims remain unresolved.
- One detailed clarification was already sent on 17 Dec (message `1a28221cc51ccf7b`). No newer reply found; do not send a duplicate or treat AIFO as approved.

### One Stop Prop
- New official-source candidate added to Supabase as **pending**, not approved.
- Public affiliate page: 12% / 15% / 20% tiered first-purchase commission; lifetime tracking does not mean recurring commission.
- Payout minimum, method and processing SLA are not published; execution platform is not specified; India publisher eligibility is not explicit; full restrictions/refund terms need review.
- Official source: https://onestopprop.com/affiliate-program
- No application, account creation or outreach performed.

## Four existing monitor results
All four existing monitors returned HTTP 200; no duplicates created:
- D2C funding: surfaced Prozo's reported ₹330 crore Series C (18 Dec) and other signals. No new lead qualified because official contact route and CRM deduplication were not completed.
- MT5 technology: surfaced AlgoDeltaFX API/MT5 compatibility and Match-Trader/Techysquad integration coverage. Existing Match-Trader record remains deduplicated; no new partnership terms verified.
- Affiliate opportunities: repeated OctoFunded public claims; India eligibility and partner approval still missing.
- Free resources: third-party credit directories surfaced; no new provider quota independently verified. No API account or key created.
- Four monitor runs consumed the configured USD 0.020 run budget. No paid Deep Research, FastPass, agent/browser steps, top-up or auto-reload used.

## Website / conversion / acquisition
- No website edit or deployment made: Blueberry's unique URL and India eligibility are unresolved, and One Stop Prop lacks enough terms to publish safely.
- Existing apex/www routing mismatch remains an owner-approval blocker. No DNS or Vercel domain assignment changed.
- No customer prospect was marked contacted. Existing Blur India and Match-Prop drafts were left untouched and unsent.
- No verified Vault orders or affiliate commissions were found/claimed.

## Next actions
1. Wait for Blueberry's reply to the 19 Dec same-thread clarification; if the answer is incomplete, one further decision should be based on the provider response, not a generic welcome.
2. Recheck the AIFO response thread after the 17 Dec request; no duplicate follow-up now.
3. Keep FundedSquad pending until the dashboard provides the personal URL and payout/India details.
4. Verify One Stop Prop India eligibility, platform, payout minimum/method and full partner terms before application or promotion.
5. Continue consented inbox triage; partner intake currently empty.
