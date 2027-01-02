# Selene Operating Control and Recovery Protocol

Last updated: 2026-12-06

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


## TinyFish free-first monitoring network (2026-12-06)
Four monitors are active on the existing wallet. The original three-monitor baseline used USD 0.015; the fourth monitor was added on 6 Dec. Four monitor runs on 6 Dec consumed USD 0.020 total. The last wallet observation was USD 4.841 on 5 Dec; the current balance has not been rechecked. Schedules use Asia/Kolkata local time:
- `84ce7767-aca4-4bd7-a78f-349ba06e71aa` — India D2C funding and growth signals, daily 09:00.
- `fe0a2ce8-d5b2-4f7c-b1f6-390ac48bc9d4` — MT5 prop technology partnerships, daily 09:15.
- `6fd2203f-14a9-4da3-9bf2-faa700c74802` — prop-firm affiliate opportunities, daily 09:30.
- `6208abb7-3566-4443-ae5d-d9984430965b` — free resources and API credits watch, daily 09:45.
- TinyFish pricing observed: Hobby Search USD 0/query; Hobby Fetch USD 0/URL; Monitor USD 0.005/run; Browser USD 0.002/min; Agent USD 0.016/step; Deep Research USD 2/run; FastPass USD 3/pass.
- Use Hobby search/fetch first. The four monitors cost approximately USD 0.020/day at one run each, or about USD 0.60 per 30 days if no extra paid usage. Do not use Deep Research, FastPass or paid browser/agent workflows unless a customer has prepaid for that task or the user explicitly approves.
- Last observed TinyFish wallet: USD 4.841 on 2026-12-05; the four runs on 2026-12-06 consumed USD 0.020. Current wallet not rechecked. Auto-reload remains unconfigured. No top-up.
- Last observed Firecrawl balance: 833 / 1,000 plan credits on 2026-12-05; not rechecked on 6 Dec. Conserve; use only for narrow official-source verification when free Hobby routes are insufficient.

## Additional verified pipeline records (2026-12-05)
- Current prospect pipeline count: 46.
- New verified public-source records include Blur India Cosmetics (fresh seed round and official marketing/PR route), Match-Prop (high-ticket business-in-a-box; referral terms not published), Match-Trader (MT5 Prop CRM and CRM API integration), OctoFunded (30% affiliate terms but proprietary platform, not MT5), QATS Prop (10-50% assigned partner range but $100 default payout minimum and no-fee status not met), and Crystal Ball Markets (20% prop challenge referral but MT7 and India eligibility not verified).
- OctoFunded, QATS and Crystal Ball Markets are researched candidates, not approved partners. Do not publish as approved or recommend to Indian residents until country/legal eligibility and exact partner terms are confirmed.
- Two Gmail drafts were created, not sent: a focused ecommerce review offer to Blur India's published marketing/PR contact, and a Match-Prop referral partnership enquiry. No cold outreach has been sent.
- Site analytics table currently has 16 events; this is an event count, not a unique visitor count. Vault order count is zero; no paid customer is claimed.

## Next broad-market product experiment
- The Prop Payout Passport is a narrow first product for prop traders, not a million-user product by itself.
- Next broad-market hypothesis: a one-dollar Pocket Page + QR Kit for creators, freelancers and small businesses. Free browser-side preview; $1 one-time unlock for an exportable mini-page, contact card and QR assets. Keep generation local to avoid API cost; use partner links for optional hosting, email, payments and print services. Prototype only after the current Solana checkout receives a full end-to-end test.
- For any external research/tool action sold through the site, require customer payment before provider spend; show the price and output scope first, cap provider cost, use free Hobby sources first, and never expose API keys.


## Free API and lead-source resource lab (2026-12-05)
Official provider pages were checked through TinyFish Hobby Fetch. These are free-tier opportunities, not yet connected to Selene's backend; no account was created and no API key was requested or stored.
- Context.dev: 1,000 credits/month, no card; search, scraping, crawl, map, monitor and company/people data APIs. Official pricing: `https://www.context.dev/pricing`.
- Spicrawl: free beta with 1,000 monthly credits, no card; 1 credit plain scrape, 3 JS render, 8 browser; failed requests cost zero. Official docs: `https://docs.spicrawl.com`.
- APIFreaks: 10,000 credits on signup, no card; 100+ first-party APIs across 20+ categories, including commodity prices, currency, domain, IP, screenshots and web scraping. Official signup: `https://apifreaks.com/signup`.
- Mantis AI: public India funded-startup list and provider-advertised 500 one-time free credits on signup, no card. Treat as an optional lead source, not an approved Selene partner.
- Lightning AI: free CPU workspace, up to 80 GPU hours after phone verification and 5 free credits. Use only if cloud compute becomes necessary; the user is tablet-first.
- The Vault's free-resource section now links these providers. This is a directory, not a live API integration. Before connecting an API, create a provider account only with user approval, verify current quota/terms, store keys server-side, and use the provider only after cost/usage controls are implemented.


## Verified recovery and expansion update (2026-12-06)
- Source commit `671f25d9fc9d4e6aaab0005580a5a2efb5e6d48e` fixes the malformed Twitter-description meta tag on the AI-agent insight page and places the first-party analytics client in the head of network, space and insight pages.
- Vercel deployment `dpl_JWJwrx99EEeRQfkCLBmsQH8ibDVK` is READY with `www.seleneetherealbutterfly.space` as a production alias. A live metadata fetch verified titles/descriptions for all three updated routes.
- Customer research workflow run #11 (`47604693583`) completed successfully, including syntax check, research/storage and local fallback persistence.
- Ops Sentinel runs `47606058125` and `47606061868` failed during deployment rollout; one captured the old insight title and the second hit a concurrent report-file rebase conflict. The next scheduled audit must recheck the READY deployment. The apex/www content mismatch remains an owner-approval issue; do not change DNS or project domain assignments.
- All four existing TinyFish monitors returned successful results. Fresh public signals include Secret Alchemist, Modern Kitchens, Kapiva and QUA; they remain unqualified research candidates until official contact routes and deduplication are verified.
- Current Supabase snapshot: 53 prospects, 0 partner leads, 11 outreach records, 5 affiliate-link rows, 0 Vault orders, 18 site events. Site events are not unique visitors.
- Inbox updates: FundingTraders says its free Try Out has ended with no reopening date; FundingPips refers the non-affiliate listing question to its portal and personal link requires a challenge purchase; FundedSquad task submissions need revision and its support redirects partnership enquiries to its partnerships team; Audacity has no new competition-rule answer.
- Bounces confirmed: `affiliate@fundedsmart.com` Google Group unavailable; `partners@ofunded.com` address not found. Do not retry without verified alternative contacts.
- No outbound messages, forms, paid actions, account creation, challenge purchase, private-data sharing, payment changes or DNS changes were performed.


## 2026-12-06 daily handover
- Latest daily run report: `data/daily-run-2026-12-06.md`.
- Durable state was updated with the 6 Dec run and Evercrest Funding as a pending affiliate research candidate only.
- Four existing TinyFish monitors were checked successfully; no qualifying new free prop offer found. BrightFunded account already exists for the user's email; FundingTraders says Try Out is no longer available.
- New official XAUUSD leverage confirmations: Blue Guardian CFD gold 1:20 max on 1-Step evaluation and 1:10 on 2-Step/Instant/funded models; FTMO 1:50 Standard and 1:15 Swing.
- Homepage's stale “Waiting for first scheduled run” label and FTMO approval date were corrected. Preserve all existing visual assets and routes.


## 2026-12-06 deployment recovery note
- Latest homepage and report edits are committed on `main`, but the production deployment did not complete.
- Vercel API rejected the deployment with HTTP 402 `api-deployments-free-per-day` and a 24-hour retry interval. The last READY deployment is still built from commit `28fe85fbc4b6254819cd2364acb3967add38a594`; the new homepage status label is not live.
- No Vercel CLI or local source checkout was available for fallback. Retry after 24 hours. Do not purchase credits, alter billing, change DNS or reassign domains.


## Affiliate & inbox run 2026-12-08
- CMC Funded contact Shahwaiz Anjum offered a discovery call for Wednesday; a same-thread reply was sent on 8 Dec asking for a time and timezone. Gmail message ID `1a253da9d8fc5612`; await scheduling details.
- FundedSquad application acceptance remains confirmed, but personal URL `https://fundedsquad.com/?squad=51121` was not verified from the affiliate dashboard or provider. Its Supabase `affiliate_url` field was cleared and status set to pending; the public Vault already labels the application accepted / link check pending and promotes no personal link.
- Tradeify affiliate application rejected 7 Dec. FundingPips remains paused because personal link requires a challenge purchase. FundingTraders has not replied to the 6 Dec privacy-safe follow-up.
- FTMO remains approved with Global and US links issued. AWeber remains approved but its PayPal-only payout route and USD 50 non-US minimum have not been verified for India.
- The Sweet Change added to `selene_prospect_pipeline` as researched only; official bulk/business email is not treated as marketing consent. Current site product pages appeared sold out.
- Supabase snapshot: 62 prospects, 0 partner leads, 16 outreach records, 9 affiliate-link rows, 0 Vault orders, 28 site events. Events are not unique visitors.
- Four existing TinyFish monitors returned HTTP 200; wallet USD 2.021 at 8 Dec 04:14 UTC, auto-reload unconfigured. No paid enrichment or top-up.
- Vercel production deployment `dpl_6Y8ScXEJN69FU8XpBY483ifk6irb` is READY. Live www Vault verified: FundedSquad link pending; no unverified personal URL promoted. No DNS or checkout changes.
- Full run evidence: `data/affiliate-inbox-run-2026-12-08.md`.


## Hyper Engine development status (2026-12-27)
- Current implementation status and rollout gates: `docs/2026-12-27-HYPER-ENGINE-IMPLEMENTATION-STATUS.md`.
- Agent runtime, evidence policy, approval controls, benchmarks and bounded retry policy are in PR #43 on `feature/unified-autonomous-intelligence`.
- A private durable task queue migration is proposed in that branch only. It has not been applied to production Supabase.
- A first OIDC-protected RSS research worker and a 15-minute GitHub Actions workflow are also proposed in the branch. They are not live until the migration and Edge Function are deployed and staging tests pass.
- Latest confirmed engine CI run before this status update: GitHub Actions run `52101559088` succeeded. The later worker/migration CI run must be checked by its exact head SHA before reporting success.
- Production Supabase currently has 50 public application tables and no dedicated agent task queue. Existing production services and customer data remain unchanged.
- Do not mark Hyper Engine autonomous, 24/7, or revenue-generating until staging and repeated live execution prove task persistence, worker recovery, independent verification and verified customer outcomes.
