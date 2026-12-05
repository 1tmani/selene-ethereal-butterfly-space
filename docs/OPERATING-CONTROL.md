# Selene Operating Control and Recovery Protocol

Last updated: 2026-12-05

## Purpose
This repository and the connected Supabase project are the durable project memory. A ChatGPT conversation is an interface, not the system of record. When a conversation fills, a new session must resume from this document, the data ledgers below, the latest GitHub commit, and the latest Supabase records.

## Durable records
- Supabase project: `twvizbytajcehvfeephj` (Asia-Pacific region).
- Qualified prospect pipeline: `public.selene_prospect_pipeline`.
- Outreach history: `public.selene_outreach_activity`.
- Approved and pending affiliate URLs: `public.selene_affiliate_links` (RLS enabled; no public/anon access).
- Partner leads: `public.selene_partner_leads`.
- Privacy-minimal traffic events: `public.selene_site_events`.
- Website health: `data/ops-status.json` and `ops-report.md`.
- Prop research: `data/monitor-status.json`, `data/seen-leads.json`, and `monitor-report.md`.
- Offline prospect fallback: `data/prospect-inbox.json` (company candidates only).
- Raw public research archive: `data/raw-source-signals.json` (not qualified leads).
- Research and website source: this repository's `main` branch.

## Independent execution lanes
1. Website / conversion: inspect the canonical repository, verify the active Vercel project and public routes, make additive reversible improvements, run the site sentinel, and verify the production deployment.
2. Organic acquisition: improve internal links, useful search content, metadata, sitemap and free measurement. Never claim traffic or rankings without analytics evidence.
3. Customer acquisition: discover distinct companies from public news RSS and other free public sources; verify each company's identity, dated signal, official domain and contact route before qualification or outreach.
4. Affiliate / prop partners: verify official programme terms and personal referral URLs; keep partner records separate from customer prospects.
5. Resilience / recovery: preserve state in Supabase and GitHub. Record each run's outputs, blockers, evidence and next retry.

## Research failover policy
- Free public RSS (Google News RSS and Bing News RSS) is the first discovery route.
- Firecrawl is optional enrichment/fallback, never a hard dependency. If its key is missing, quota is exhausted, or the endpoint fails, continue with RSS.
- If Supabase is available, store candidates in `selene_prospect_pipeline`. If the service-role key is unavailable, append only named-company candidates with direct publisher URLs and recent actionable signals to `data/prospect-inbox.json`; commit raw RSS separately to `data/raw-source-signals.json`. Never promote generic rankings, reviews, lists or article titles into company records.
- Local and database deduplication must run before saving. Store source URL, publisher and publication date when available. Prefer direct publisher URLs from Bing RSS; Google News aggregator links are raw signals only.
- A source failure must not cancel unrelated research, site checks, partner review or inbox processing.

## Cost and safety guardrails
- Do not buy credits, enable auto-reload, purchase services, run paid enrichment or add paid APIs.
- TinyFish balance was observed at USD 4.856 on 2026-12-05; do not use paid TinyFish agent/research/fast-pass routes or top up. Zero-priced hobby routes may be used only when the provider confirms their current price.
- Firecrawl balance was observed at 852 / 1,000 plan credits on 2026-12-05. Prefer free RSS and conserve credits for narrow verification.
- Never store secrets, service-role keys, private contact data or credentials in Git.
- Never send unsolicited mass outreach. Honor consent, suppression and opt-out records. Keep new prospect records in researched/unverified status until evidence and contact routes are verified.
- No paid checkout, customer provisioning, payment settings, DNS, domain routing, legal terms or trading execution changes without explicit approval.

## Chat handover checklist
At the start of every new conversation or automation run:
1. Read this document and the latest commit.
2. Read `ops-report.md`, `monitor-report.md`, and `data/prospect-inbox.json` if present.
3. Query the current Supabase project and inspect prospect, partner, outreach and site-event counts.
4. Inspect active Vercel project/deployment/domain mappings; do not assume the apex and www domains point to the same project.
5. Continue the next unblocked item in each of the four business engines plus resilience.
6. Update the durable records before reporting. Report only tool-verified changes, not intentions.

## Current verified infrastructure findings (2026-12-05)
- GitHub repository: `1tmani/selene-ethereal-butterfly-space`, default branch `main`.
- The repository already has scheduled workflows for operations checks, prop-offer monitoring, customer research and risk-engine tests.
- The customer research workflow previously required all three credentials (Firecrawl, Supabase URL and Supabase service key), so a missing Firecrawl key stopped the whole lead-discovery run. This has been changed to a free-first RSS fallback and local Git inbox.
- The www domain is attached to Vercel project `selene_omega_final_fixed`; the apex domain is attached to `the-chrysalis-lounge`. Treat this as a live routing mismatch requiring owner approval before changing domain assignment.
- FTMO affiliate approval email confirms Global and US tracking URLs; FundedSquad affiliate application acceptance is confirmed; AWeber Advocate welcome email confirms a unique referral URL. These are stored in `selene_affiliate_links` and displayed in the appropriate site sections.
- Clarity Traders is only a researched application opportunity, not an approved Selene partner. Its official terms require at least 60 seconds per trade and prohibit HFT/hedging; make this caveat prominent.
- The latest observed operations report showed HTTP 200 for the five primary pages and mobile viewport metadata. It did not measure traffic or conversions.
- GitHub Actions ran the free-first discovery worker successfully on 5 Dec 2026: 19 raw RSS signals were archived locally, but no Supabase records were written because the GitHub Actions service-role secret was empty. Those 19 signals were reclassified as raw/unverified, not qualified leads.
- The operations and customer-research workflows previously raced while committing reports; both now use full-history checkout and fetch/rebase/retry before pushing.


## Selene Utility Vault (2026-12-05)
- Public route: `/vault.html`; linked from the homepage navigation and sitemap.
- Offer: free browser-side MT5/prop drawdown calculator; paid `prop_payout_passport_v1` printable report at USD 1.00 one time.
- Payment tables: `selene_vault_orders`, `selene_vault_payment_intents`; RLS enabled, service-role access only.
- Edge functions: `selene-vault-checkout` (fixed USD 1.00, live SOL/USD quote with CoinGecko then Binance fallback, unique Solana Pay reference and 20-minute expiry) and `selene-vault-verify` (finalized transaction verification, destination, amount, reference, timestamp, and one-time atomic order confirmation).
- Payment uses the already-configured Selene recipient in the payment backend. Do not expose the address in logs or public docs. Never request seed phrases/private keys.
- The paid report is unlocked in the browser after server verification. It is a user-input risk calculation, not a trading signal or payout guarantee. No customer has purchased it yet as of the latest database check.
- Partner application form calls the existing `partner-lead-intake` function. Partner terms describe a two-sided pilot: partners can refer Selene products, and Selene can refer approved partner products. Each direction requires written commission, attribution, refund, threshold and payout terms before approval.
- Approved referral links in the Vault: FTMO Global and FundedSquad. AWeber is approved but not promoted because India payout availability remains unverified. Goat Funded Perps is a researched partner candidate; no application or approval yet.
- The page commit containing the first Vault release was deployed to production as Vercel deployment `dpl_5VJ8uFPoSd5CFmQnxGBCNdWwMSJh`, state READY, with production aliases including `www.seleneetherealbutterfly.space`. A later GitHub edit added approved partner cards; that later commit has not yet been confirmed in a production deployment.

## Research-worker secretless database ingestion
- Edge function: `selene-prospect-ingest`. It validates GitHub Actions OIDC JWTs against GitHub's published JWKS and restricts writes to repository `1tmani/selene-ethereal-butterfly-space`, branch `main`, and workflow `.github/workflows/selene-customer-research.yml`.
- Customer research workflow now requests `id-token: write` and uses the public Supabase publishable key plus OIDC; it no longer requires a Supabase service-role key stored in GitHub secrets.
- Free Google News RSS and Bing News RSS are primary sources. Firecrawl is optional when RSS returns fewer than two results. Local GitHub inbox remains fallback.
- First verified run on 2026-12-05 completed successfully: syntax preflight passed, four candidate records routed to Supabase (including duplicate responses), zero candidates fell back to the Git inbox, and three new raw signal records were archived. Database count rose from 37 to 39 prospects, indicating two net new records after deduplication.
- Push race recovery was exercised: the first push attempt hit a non-fast-forward race; the workflow fetched/rebased and completed successfully. Prop monitor now also retries fetch/rebase/push.
- Do not count duplicate responses as new leads. Keep separate counts for inserted, duplicate, rejected and locally queued records.
