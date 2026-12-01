# Selene acquisition pipeline setup

## What is deployed in the database
- `selene_prospect_pipeline`: public business signals, source URLs, fit scores, and outreach drafts.
- `selene_outreach_activity`: auditable outreach history.
- These records are separate from the opt-in trader waitlist. Do not add scraped personal emails or private social data.

## Scheduled GitHub research
Workflow: `.github/workflows/selene-customer-research.yml`
Script: `scripts/discover-prospects.mjs`
Schedule: daily at 08:00 Asia/Kolkata (02:30 UTC), plus manual dispatch.

Add these two repository Actions secrets before the scheduled job can collect records:
1. `FIRECRAWL_API_KEY` - Firecrawl search API key.
2. `SUPABASE_SERVICE_ROLE_KEY` - Supabase service-role key. Store only in GitHub Secrets; never commit or expose it.

The Supabase project URL is already configured in the workflow. If either secret is missing, the workflow exits safely and logs that research was skipped. It does not send emails, DMs, or contact forms. It only stores public-source evidence and draft outreach for human review.

## Current email status
The website waitlist stores explicit marketing consent. Automated confirmation and campaign delivery are not enabled yet. Before enabling them, configure a verified sender domain and an email provider, then add double opt-in, unsubscribe tokens, suppression checks, and delivery logs. Do not send campaigns to public research prospects; only contact them through their published business contact route with applicable legal and platform rules respected.

## Trading and payments
The MT5 bridge currently receives telemetry only. Account provisioning, server-side risk enforcement, payment processing, and reward payouts require a contracted broker/manager API and approved payment/payout providers. Keep checkout disabled until those integrations and legal review are complete.
