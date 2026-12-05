# Selene Network: Organic Acquisition Engine

Last updated: 2026-12-06  
Status: operating plan; no traffic, signup or revenue results are assumed.

## Objective

Turn the Network into a repeatable discovery loop: a creator arrives for a clear benefit, publishes a useful contribution, shares a trackable link, and brings the next creator or customer. Prioritize real conversations and useful work over vanity traffic.

## The growth loop

1. **Attract:** publish a practical, niche-specific resource or creator spotlight.
2. **Convert:** send visitors to the Network's existing creator profile and community entry points.
3. **Activate:** prompt a first contribution: portfolio link, useful post, service submission, or collaboration request.
4. **Distribute:** give each creator a shareable profile/invite link. Referral codes currently exist, but attribution and rewards are not active; do not promise points, gifts or cash.
5. **Retain:** feature approved work, invite creators to collaborate, and publish a weekly digest of useful new work.
6. **Learn:** measure visits, CTA clicks, signups, profile submissions, approved profiles and returning contributors. Do not infer signups or revenue from page views.

## First audience wedges

Start narrow. A generic global network is difficult to explain and harder to acquire users for.

- **Independent artists and designers:** portfolio visibility, creative collaborations and product showcases.
- **AI/software builders:** project demos, practical explainers and collaborators.
- **Writers/researchers/educators:** source-backed guides, explainers and specialist services.
- **Small businesses:** clear, reviewed service listings and project requests.

Choose one wedge for each campaign. Do not mix four audiences in one message.

## Zero-budget weekly operating cadence

- **Monday:** publish one useful original resource on the site, with a clear next action.
- **Tuesday:** identify 15 relevant creators from public portfolios and communities; record source URL, niche and why Selene is relevant.
- **Wednesday:** send up to 5 individually written, permission-respecting invitations. No bulk scraping, unsolicited automation or fabricated personalization.
- **Thursday:** publish one creator spotlight or collaboration brief, only with permission.
- **Friday:** review analytics and the moderation queue; respond to contributors and improve the weakest conversion step.
- **Weekend:** share the week's best resource and invite one concrete contribution.

This is a suggested cadence, not evidence that outreach has been sent.

## Distribution rules

- Each campaign gets a distinct UTM source, e.g. `utm_source=x_creator_spotlight`, `utm_source=reddit_community`, `utm_source=linkedin_builder`.
- Share only where self-promotion is allowed; contribute useful answers before linking.
- Use a direct, specific CTA: "Submit one portfolio piece for review" is better than "Join our ecosystem".
- Ask before featuring a person's work, image or testimonial.
- No paid ads, paid lists, fake accounts, engagement pods, mass DMs or purchased traffic.
- Never claim guaranteed customers, income, jobs, prizes or referral rewards.

## Funnel metrics

| Stage | Event / evidence | What it tells us |
|---|---|---|
| Discovery | page_view + UTM source | Which channels send visits |
| Interest | cta_click | Whether the page earns action |
| Registration | verified Supabase signup count | Whether visitors create accounts |
| Contribution | post/profile/service submission count | Whether members activate |
| Trust | approved/public profile and listing count | Whether moderation produces useful inventory |
| Retention | returning users / repeat contributions | Whether the network gives people a reason to return |
| Commercial | verified paid orders and refunds | Whether the platform earns revenue |

Page views and CTA clicks are not conversions. Report counts only from the relevant backend or analytics records.

## Current product constraints

- Creator profiles are saved privately with `is_published=false`; the restricted owner workspace can approve/publish or reject/hide them.
- Posts and comments are submitted as pending and need moderation.
- Service listings are submitted as pending and need moderation.
- Referral invite codes can be generated, but referral attribution and rewards are not active.
- Payments, prizes and payouts are not active.
- No public creator directory inventory or active service inventory is guaranteed.

## Next build sequence

1. Finish creator onboarding copy and verify owner moderation permissions.
2. Add a clear public creator profile preview/share card only after a profile is approved.
3. Add a weekly editorial spotlight workflow with consent and source links.
4. Verify analytics endpoint schema, privacy disclosure and dashboard reporting before using metrics for decisions.
5. Add referral attribution only after idempotency, abuse controls, terms and a tested reward ledger exist.
6. After deployment quota resets, deploy and verify every changed page in production.

## Handoff

Every task must record: exact file path, commit/PR, test or verification evidence, production status, blocker, and next task. Never mark a repository commit as live production.
