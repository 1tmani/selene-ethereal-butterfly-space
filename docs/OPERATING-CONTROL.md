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
