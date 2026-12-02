# Selene Prop: MT5 and Solana checkout architecture

Status: implementation prepared, launch locked. Do not enable purchase flags until all readiness gates below pass.

## Selected MT5 provider

**MetaApi** is the selected integration candidate because it provides:
- MT4/MT5 account provisioning and account-management REST APIs.
- MT5 demo-account creation where the broker permits terminal-based demo registration.
- Trading account connectivity and balance/equity/position/history data.
- A dedicated Risk Management API intended for prop-firm challenges, with equity/balance tracking, challenge criteria, real-time failure notifications and challenge statistics.

Official documentation:
- https://metaapi.cloud/docs/provisioning/api/generateAccount/createMT5DemoAccount/
- https://metaapi.cloud/docs/provisioning/api/account/createAccount/
- https://metaapi.cloud/docs/risk-management/
- https://metaapi.cloud/

## Important provider limitation

MetaApi does not magically supply a broker MT5 server or grant broker manager rights. Demo-account creation only works for brokers that permit the relevant registration flow. A real broker server name, supported account type, leverage, provisioning profile and provider credentials must be configured and tested. MT5 netting accounts are not supported by the currently documented Risk Management API; use a supported hedging account.

The chosen operating model is simulated MT5 demo accounts, not real broker capital. Do not describe the programme as live-funded or promise cash rewards until the operating and legal model is separately verified.

## Required Supabase Edge Function secrets

Configure these server-side only. Never put them in browser JavaScript, HTML, GitHub Pages, or public environment variables.

- METAAPI_TOKEN
- METAAPI_PROVISIONING_PROFILE_ID
- METAAPI_SERVER_NAME
- METAAPI_ACCOUNT_TYPE
- METAAPI_LEVERAGE
- METAAPI_CREDENTIALS_ENCRYPTION_KEY
- SOLANA_RPC_URL (optional; otherwise the public Solana mainnet RPC is used)

Supabase service secrets required by functions:
- SUPABASE_URL
- SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY

The provider integration must encrypt generated MT5 passwords at rest and return credentials only to the authenticated owner after the account is provisioned and the risk rules are attached.

## Solana checkout

- Chain: Solana mainnet
- Asset: native SOL only (not SPL tokens, USDT, or other chains)
- Recipient: 4BtyE1Ezaf9WEM8rXEYMpLtgQswfpZ4ogyAkRfMN22gM
- Customer price list: USD
- Checkout amount: converted from USD to SOL using a live CoinGecko SOL/USD quote when the payment intent is created.
- Quote lifetime: 15 minutes.
- Each payment intent has a unique reference and expected lamport amount.
- Mark an order paid only after a matching finalized on-chain transfer is verified.
- Never treat screenshots, wallet "sent" states, or unfinalized transactions as payment proof.

## Draft price schedule (not published and not purchasable)

| Account size | Two-Step | One-Step | Instant |
|---:|---:|---:|---:|
| $5,000 | $39 | $59 | $149 |
| $10,000 | $69 | $99 | $279 |
| $25,000 | $149 | $219 | $599 |
| $50,000 | $269 | $399 | $1,099 |
| $100,000 | $499 | $749 | $1,999 |

A 10% launch discount is configured for One-Step and Two-Step; Instant has no launch discount. These are draft prices only and require provider-cost and commercial review before publication.

## Cost and launch gate

MetaApi's public pricing currently lists cloud-G1 hosting at $0.039376 per active account-hour and Risk Management API at $0.00315 per account-hour, before account deployment/registration charges and any subscription or broker costs. This is approximately $30.62 for 30 days of continuous active hosting plus the listed $0.23625 deployment and $2.10 account-add charge where applicable. Verify current pricing with MetaApi before launch. A low-priced challenge may have little or negative margin if a trader keeps an account active for more than a month.

## Mandatory readiness checklist

1. Obtain a MetaApi account and server-side API token.
2. Confirm a broker/server that permits demo-account registration and supports the desired hedging account type, leverage and balance.
3. Configure the provisioning profile and account type; test automated MT5 account creation.
4. Configure MetaApi Risk Management API and map Selene's published rules to its supported criteria.
5. Test real-time equity/balance updates, challenge failure alerts, account disabling and recovery/retry behavior.
6. Encrypt MT5 credentials at rest and test owner-only retrieval.
7. Test Solana underpayment, overpayment, duplicate transaction, expired quote, RPC outage and replay cases.
8. Validate pricing margin against active-account duration, provider fees, broker costs, support and payout exposure.
9. Complete legal terms, eligibility, disclosures and payout operations review.
10. Only then set each plan `active=true`, `purchase_enabled=true`, and `pricing_status=live`.

Current safety state: all plans remain inactive; purchase_enabled=false; checkout must reject new orders.
