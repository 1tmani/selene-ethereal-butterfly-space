# Selene Network: Organic Acquisition Engine

Last updated: 2026-12-06. Operating plan only; no traffic, signup or revenue results are assumed.

## Objective
Build a repeatable discovery loop: a creator arrives for a clear benefit, publishes useful work, shares a trackable link, and brings the next creator or customer. Prioritize useful work and real conversations over vanity traffic.

## Growth loop
1. Attract with a practical niche-specific resource or creator spotlight.
2. Convert with the existing Network creator and community entry points.
3. Activate with a first contribution: portfolio link, useful post, service submission or collaboration request.
4. Distribute through creator invite links. Codes exist, but attribution and rewards are inactive; never promise points, gifts or cash.
5. Retain through approved-work spotlights, collaboration briefs and a weekly digest.
6. Learn from visits, CTA clicks, verified signups, profile submissions, approvals and repeat contributions.

## First audience wedges
- Independent artists/designers: portfolio visibility, collaborations and product showcases.
- AI/software builders: project demos, explainers and collaborators.
- Writers/researchers/educators: source-backed guides and specialist services.
- Small businesses: reviewed service listings and project requests.

One audience per campaign. A generic global-network pitch is too vague to convert.

## Zero-budget weekly cadence
- Monday: publish one useful original resource with one clear action.
- Tuesday: identify 15 relevant creators from public portfolios/communities; record source URL and relevance.
- Wednesday: send up to 5 individually written, relevant invitations. No bulk scraping or unsolicited automation.
- Thursday: publish one creator spotlight or collaboration brief, with permission.
- Friday: review analytics and moderation queues; improve the weakest conversion step.
- Weekend: share the best resource and invite one concrete contribution.

This is a proposed cadence, not evidence outreach has been sent.

## Distribution rules
- Use distinct UTM sources per channel, e.g. `x_creator_spotlight`, `reddit_community`, `linkedin_builder`.
- Share only where self-promotion is allowed; contribute useful answers before linking.
- Prefer "Submit one portfolio piece for review" over "Join our ecosystem".
- Ask before featuring work, images or testimonials.
- No paid ads, purchased lists, fake accounts, engagement pods, mass DMs or purchased traffic.
- Never promise customers, income, jobs, prizes or referral rewards.

## Funnel measurement
| Stage | Evidence | Meaning |
|---|---|---|
| Discovery | page_view + UTM | Which channels send visits |
| Interest | cta_click | Whether the page earns action |
| Registration | verified Supabase signup count | Whether visitors create accounts |
| Contribution | post/profile/service submission count | Whether members activate |
| Trust | approved profiles/listings | Whether moderation creates useful inventory |
| Retention | returning users/repeat contributions | Whether members return |
| Commercial | paid orders and refunds | Whether the platform earns revenue |

Page views and clicks are not conversions. Only report counts from the relevant source.

## Product constraints
- Creator profiles save privately with `is_published=false`; owner workspace can publish or reject.
- Posts/comments/services require moderation.
- Referral codes can be generated, but attribution and rewards are inactive.
- Payments, prizes and payouts are inactive.
- No public inventory or active service supply is guaranteed.

## Next build sequence
1. Verify creator moderation permissions and public profile sharing.
2. Add approved-profile preview/share cards after end-to-end testing.
3. Add an editorial spotlight workflow with consent and source links.
4. Verify analytics endpoint schema, privacy disclosure and reporting.
5. Add referral attribution only after idempotency, abuse controls, terms and reward-ledger tests.
6. Deploy and verify production after Vercel quota resets.

## Handoff
Record exact path, commit/PR, test evidence, production status, blocker and next action. A repository commit is not a live deployment.
