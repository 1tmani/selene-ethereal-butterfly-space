# Free Funding & Partner Hunter — Run Report

**Date:** 2026-12-28 (Asia/Kolkata)  
**Status:** Partial completion. Four existing monitors ran successfully. No purchases, paid research, account creation, applications, outreach, payment changes, DNS changes or deployment changes.

## Durable handover

- Read `docs/OPERATING-CONTROL.md`, `data/operating-state.json`, the 27 Dec autonomous revenue report, `ops-report.md`, and `monitor-report.md`.
- Latest commit at inspection: `de74e4578465c9156b67a9e613978cc3830fe3b2`.
- Operating state updated on 28 Dec and committed as `32443120a0e11f90a020ed649a502427397e23d1`.
- The four existing TinyFish monitors were run once each and all returned HTTP 200. No duplicate monitor was created. No wallet balance was rechecked; no paid TinyFish or Firecrawl route was used.

## Free funding — current official findings

### FundingTraders Try Out — current official offer, India eligibility still unverified

Official pages currently advertise a free $1,000 Try Out with limited country seats and a dedicated registration route. The official Help Center article, updated 10 Sep 2026, says no entry fee, card, deposit, phase fee or activation fee at any stage. It is MT5-only, new-user-only and limited to one Try Out/profile per person.

Verified rules from the official Help Center:
- Evaluation target: 10% of starting balance, based on balance, with all positions closed.
- Daily loss: 3%; maximum loss: 10% trailing from the highest recorded balance.
- Maximum risk per trade idea: 2% of initial account balance.
- No time limit; at least 2 trading days to pass.
- Metals leverage: 1:10. Funded-phase commission: $3 per lot round trip.
- Funded share: 80%; payout consistency: largest profit day must be no more than 50% of total profit.
- Funded payout requirements: at least 2 funded trading days, at least $25 profit, no more than 30% of profit from news-influenced trades, and all positions/orders closed.
- Default first payout timing: 21 days after first funded trade. Lifetime payout cap: $500.
- Rise payout: $200 minimum; stated processing 24–48 hours, excluding weekends. Crypto: $50 minimum only if Rise is unavailable; stated processing 24–48 hours.

**Important qualification:** The current landing page says 2,000 spots and “limited spots per country”, but neither it nor the rule article names India or confirms an India seat is open. Do not label this India-eligible until provider confirmation. It is a simulated evaluation and simulated funded account with real-cash performance payouts, not a live broker capital account. The $500 lifetime cap and payout rules are material limitations.

Official evidence:
- https://tryout.fundingtraders.com/
- https://fundingtraders.com/help/en/articles/16762255-try-out-account

### Axi Select — excluded from the strict free/no-deposit shortlist

Axi's official page calls the programme free to join and says MT4/MT5 are supported, with monthly payouts and up to 80% profit share at the highest stage. However, it requires a live Axi account and a minimum $500 deposit, then 20 closed trades and an Edge Score of at least 50. This is not a no-deposit or no-capital-risk free challenge, so it is excluded from the target shortlist.

Official evidence: https://www.axi.com/int/funded-trader-program

## Partner / monetisation research

### MarketMates — new official partner prospect, not approved

The official PartnerMate page describes brokerage revenue share up to 60% or fixed per-lot/custom arrangements, on-demand withdrawals from the available PartnerMate wallet, no minimum referral count or monthly trading-volume target, and the ability to discuss custom campaigns. It explicitly lists MT5 and Match-Trader for FX/CFDs and a broker-backed PropMate challenge product. The page says gold-specific pricing can be explored and is subject to approval.

Not yet verified: India publisher eligibility, actual prop-referral commission, gold/XAUUSD per-lot rate, attribution window, payout rail/minimum, refund/chargeback treatment and any India payout restrictions. No application or approval has occurred. Treat this as a high-priority written-terms enquiry, not an approved referral offer.

Official evidence: https://marketmates.com/partners/

### Existing partner checks

- FTMO's current official programme page continues to describe free affiliate participation, 8% starting CFD commission, up to 20% at higher tiers, a €50 approved-balance payout threshold, and bank/Skrill/crypto payout options. This is an existing approved Selene partner; no duplicate record or application was created. Existing issued Global and US links remain the only verified routes in the ledger.
  - https://ftmo.com/en/affiliate-programme/
- Atlas Funded's official page advertises 12.5% starting commission, a 90-day cookie, lifetime repeat attribution, $50 minimum and bank/crypto payout. India publisher eligibility and India-usable payout method were not established, so it remains unapproved and is not promoted.
  - https://www.atlasfunded.com/affiliates
- Bullwaves partner page advertises broker and prop partner tracks, CPA and revenue-share claims, but does not provide sufficient public terms for India eligibility, payout thresholds, attribution or product-specific prop referral commissions. Not qualified.
  - https://bullwaves.com/partner

## Existing monitor network — 28 Dec run

- **India D2C/growth:** fresh signals included RAS Beauty coverage and HOCCO/other consumer activity. No new company was qualified; no duplicate prospect was inserted.
- **MT5 technology:** fresh Match-Trade Technologies and vendor signals surfaced. Match-Trader remains the existing known integration candidate; no distinct, verified new partner record was added.
- **Prop affiliate:** OctoFunded blog and ThinkMarkets partnership pages appeared. OctoFunded's known 30% headline terms still lack India affiliate/payout eligibility confirmation. ThinkMarkets needs full official prop-partner terms before qualification.
- **Free resources:** no new offer met the official-source verification bar. Previously recorded free resource offers remain unchanged and are not connected APIs.

## Website / acquisition / resilience

- Attempted direct public route inspection of homepage and `/vault.html`; the web reader returned access errors for both. No route-level HTTP 200 claim is made.
- No website source edit was justified by the evidence available in this run. The Vault's payment/fulfilment test remains pending; paid report saving must remain paused until end-to-end verification.
- The customer, website, organic acquisition and partner engines remain independent. No new lead was promoted from monitor search snippets alone.
- No outbound messages were sent and no provider reply was received in this run.

## Next actions / retry gates

1. **FundingTraders:** verify India seat availability and country eligibility through an official written response before registration. Do not create another profile or retry the old account if already registered.
2. **MarketMates:** obtain written India eligibility, commission schedule for prop and gold referrals, attribution window, payout minimum/method and refund/chargeback terms before applying.
3. **SEQUIANT and existing pending partners:** continue waiting until their recorded follow-up due dates; do not resend the same unanswered message early.
4. **Website:** retry homepage and Vault route checks through a direct production HTTP/deployment route. Do not change DNS, domain assignments, checkout settings or legal terms.
5. **Monitor and resource budget:** continue free public sources first; no top-up, auto-reload, paid agent, Deep Research, FastPass or paid browser route.
