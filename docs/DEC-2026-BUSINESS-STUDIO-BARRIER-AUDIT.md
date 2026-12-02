# Selene Business Studio — Barrier Audit and Fix Log
**Checked:** 3 December 2026  
**Scope:** public website, enquiry backend, SEO basics, prospect CRM and existing daily prospect-discovery workflow.

## Executive finding
The biggest barrier was not a missing website. It was a mismatch between the homepage's prop-trading identity and the broader revenue strategy. Business buyers had no dedicated landing page, clear service ladder, public sample work or tested inbound enquiry route. The second major barrier remains the lack of a paid client outcome and permissioned case study.

## Fixes implemented

### 1. Separate business-buyer positioning
- Added https://www.seleneetherealbutterfly.space/business.html as a dedicated Business Studio landing page.
- Linked it from the Selene Prop navigation and top announcement banner.
- Linked Business Studio from the Selene Engine page.
- Kept the trading platform and prop software pages intact rather than forcing unrelated buyers through one homepage.
- Service paths: Storefront Revenue Audit, Workflow Automation Blueprint, Trading Operations Technology.

### 2. Clear entry offers and test pricing
Initial India pilot prices now shown:
- Storefront Mini Audit: ₹4,900.
- Full Journey Audit: ₹14,900.
- Workflow / Tech Discovery: from ₹7,500.

These are test prices, not proven market-clearing prices. The page requires a written scope and acceptance criteria. It does not collect online payments or promise conversion lifts. Taxes, implementation and third-party costs are confirmed separately where applicable.

### 3. Proof without fabricated testimonials
Two public-page sample audits are linked:
- The Whole Truth Foods.
- Blue Tokai Coffee Roasters.

Both are explicitly labelled illustrative public research, not commissioned work, testimonials or measured revenue results. A sample separates observable page facts from hypotheses that require the buyer's own analytics.

### 4. Inbound enquiry capture
- Added a public form for company, contact, work email, website, team size, service interest and desired outcome.
- Deployed Supabase Edge Function `business-lead-intake`.
- Enquiries are stored in `selene_saas_leads` with source `business_studio_page`.
- Table RLS is enabled and there are no public table policies; writes are performed server-side using the service role.
- Function validates required fields and consent, rejects oversized requests, uses a honeypot, restricts browser CORS to the canonical www domain, and suppresses duplicate submissions by email within ten minutes.
- End-to-end smoke test returned HTTP 200 with the expected accepted response. The synthetic QA record was deleted immediately; zero QA rows remain.
- No automatic email alert is configured; enquiries are stored for review. The form is not a marketing subscription.

### 5. Search discovery and technical SEO
- Main homepage links to Business Studio in navigation and top banner.
- Business page has a unique title, description, canonical, social metadata and ProfessionalService structured data.
- Selene Engine page now has a canonical, Open Graph/Twitter metadata and WebPage structured data.
- Sitemap includes homepage, business.html and software.html.
- robots.txt allows crawling and references the sitemap.
- Vercel runtime-error check returned no runtime errors in the last seven days.

### 6. Prospect acquisition upgraded
- Ecommerce CRM now contains 21 distinct prospects: 1 contacted, 3 drafted, 17 researched.
- One email to The Whole Truth Foods was sent. No other outreach was sent.
- Blue Tokai was added as a researched lead with an official collaboration/brand-partnership form route and a public sample audit. A tailored form message is now drafted in the CRM; it has not been submitted.
- Existing daily GitHub Actions customer-research workflow was extended with three broad D2C/ecommerce growth searches. It extracts a candidate company name from brand-led headlines, stores at most one new candidate per query (up to three per run), deduplicates by company/category, and leaves website/contact blank until a human verifies them. These are low-confidence research candidates, not outreach-ready leads. It requires the existing Firecrawl and Supabase repository secrets; if they are missing, the script exits without inserting records.
- The workflow still runs on its existing daily schedule (02:30 UTC / 08:00 India time). Its next run has not yet been verified after this code change.

## Remaining barriers

### A. No paying customer yet
CRM count is not revenue. There is one sent email, no recorded human reply, no paid client, and no recognised revenue. The first milestone is one paid ₹4,900 mini audit, delivered to a real client with documented acceptance.

### B. No commissioned case study
Public samples establish the delivery format, not client outcomes. After the first paid delivery, request permission to publish a factual case study with baseline, work completed, measured results (if available) and limitations.

### C. Sales route quality is uneven
Only use official business/partnership routes. Several researched companies expose only customer-support, grievance, wholesale or franchise channels; those remain blocked from service outreach until a relevant ecommerce/growth route is found.

### D. Lead follow-up and notification
The business form stores leads but does not send an email alert. There is no automated CRM-to-Gmail notification or scheduled follow-up configured. Do not claim otherwise.

### E. Prop-firm platform remains a separate, unlaunched product
MT5 provisioning, risk enforcement, payout operations and the MetaApi connection are not verified live. Selene Prop checkout remains disabled. Do not use the Business Studio launch as evidence that prop-firm account delivery is ready.

## Operating scoreboard
Track these separately:
1. Unique qualified accounts researched.
2. Official business contact routes verified.
3. Outreach drafts approved.
4. Messages actually sent.
5. Human replies.
6. Qualified discovery conversations.
7. Proposals sent.
8. Paid pilots and cash received.
9. Delivery accepted.
10. Repeat purchase, retainer and referral.

Never count page views, leads, drafts, sent emails or proposed prices as revenue.

## Immediate execution order
1. Review replies to the already-sent The Whole Truth email; do not send repetitive follow-ups.
2. Route a Blue Tokai partnership enquiry only after approval of the tailored form message.
3. Work the three existing drafted ecommerce leads after verifying their contact routes.
4. Sell and deliver the ₹4,900 mini audit before expanding the software roadmap.
5. Turn the first successful delivery into a permissioned case study and referral request.
6. Only then increase outbound volume or build a subscription product.


### Contact-route quality correction
Conscious Chemist was moved back to research-only after checking its official page: the published hello@ address is explicitly described as customer support, and the form is for bulk product orders. No service pitch will be sent through either route. This leaves 1 contacted, 3 drafted and 12 researched prospects.


### Additional lead batch
Five more companies were added to the ecommerce CRM as research-only: Wakefit, The Sleep Company, The Souled Store, Snitch and Atomberg. Their growth signals are sourced, but most official contact routes are customer support, bulk-order or unverified; no outreach was sent through those routes. The expanded lead pack is documented in DEC-2026-ECOMMERCE-LEAD-PIPELINE-02.md.


### Delivery readiness additions
- Created a repeatable Workflow Automation Blueprint project and delivery template.
- Created a fixed-scope Storefront Mini Audit proposal template and delivery template.
- Three outreach activities are now logged as drafts in the CRM (MasterChow, Longway and Blue Tokai); only The Whole Truth email has been sent.
- CRM remains 21 ecommerce prospects: 1 contacted, 3 drafted, 17 researched. There are zero inbound enquiries, zero paid customers and zero recorded revenue.
