# Selene Network: Creator Retention, Trust & Growth Loop

Last updated: 2026-12-06
Status: implementation plan and source audit; no production changes claimed.

## Why this work exists

The Network already supports account registration, moderated community posts/comments, creator profile submissions, service listing submissions, public display of approved profiles/services, post reactions, and referral-code generation.

The next growth constraint is not another generic landing page. It is the missing loop between a creator's first visit, a useful first contribution, discovery by another member, a repeat visit, and a measurable referral.

## Source-verified current behavior

Reviewed in the default branch:
- `network.html`: members can sign up/sign in; posts and comments enter moderation; service listings enter moderation; creator profiles are upserted as unpublished; approved creator profiles and services appear in public feeds; referral codes can be generated and copied; the daily creative prompt is local-only.
- `network-dashboard.html`: owner interface checks the authenticated user's `app_metadata.role === 'admin'` in browser code; moderation actions update Supabase records directly from the browser client. The page's warning says database RLS also enforces access, but this repository inspection did not include the deployed policies, so that claim remains unverified here.
- `selene-analytics.js`: sends `page_view` and `cta_click` events with page path, referrer origin and a sanitized `utm_source` to the Supabase Edge Function. It does not currently identify a signup, creator submission, profile approval, service publication, referral conversion or paid order in the browser event payload. This is not enough to measure the full acquisition funnel.
- A root `privacy.html` file was not found at the exact path checked. This does not prove no privacy notice exists under another route or in another surface.

## Critical trust and security checks before growth scaling

1. Inspect the deployed Supabase RLS policies for every table used by the public page and owner workspace.
2. Verify that only server-managed admin claims can update moderation state. Client-side role checks are a user-interface gate, not a security boundary.
3. Verify whether a public user can select private creator fields, referral data, moderation queues, or reward ledger rows. Public page query projections alone do not prove database privacy.
4. Verify analytics Edge Function schema, retention, access controls, and whether consent/disclosure requirements are satisfied for the actual jurisdictions and technologies used.
5. Add a clear privacy notice link and explain what analytics records, why, and how long they are retained. Do not add more tracking until this is settled.
6. Test account deletion, email confirmation, sign-out, and profile edit behavior before recruiting at scale.

## The product loop to build

### Loop A: first useful action
- Make the first-run path obvious: complete a creator profile, publish a useful post, or submit a service.
- Add a short progress checklist that reflects real saved state, not fake completion.
- Explain that profiles, posts, comments and services are reviewed before public display.
- Show examples of strong profiles and useful posts without fabricating member testimonials.

### Loop B: discovery and repeat visits
- Give every approved creator a stable public profile route with a shareable URL.
- Render only explicitly public profile fields. Never expose email, internal user IDs, moderation notes, referral records or private links.
- Add category and skill filters only when the published directory has enough real profiles to make them useful.
- Add a weekly creator spotlight only with creator opt-in and an owner approval step.
- Build a “what changed” digest from real published content, with email opt-in and unsubscribe support.

### Loop C: collaboration
- Let visitors express interest through a controlled contact action that does not expose a creator's private email.
- Add a collaboration request record with sender, recipient, message, status and timestamps, protected by RLS.
- Add spam limits, block/report controls and a clear no-guaranteed-response disclaimer.
- Do not introduce payments, escrow, jobs or earnings claims until fulfillment and dispute processes exist.

### Loop D: referral attribution
- Referral codes are currently generated, but rewards and attribution are not active.
- Persist the pending referral server-side at signup; do not trust a browser-only localStorage value as proof of attribution.
- Define one qualifying event, a time window, duplicate-account rules and fraud review before enabling any reward.
- Keep the referral ledger auditable and reward issuance disabled until terms and fulfillment are verified.

## Measurement plan

Track only events that can be verified:
- anonymous page view
- CTA click
- signup completed (server-confirmed)
- creator profile submitted
- creator profile approved/published
- first post published
- first service published
- collaboration request sent/accepted
- referral attributed/qualified
- paid order completed (only after a real checkout exists)

Core funnel:
1. Landing page visits
2. Network page visits
3. Signup completion rate
4. First useful action rate
5. Approval rate and median review time
6. 7-day returning creator rate
7. Share-link visits and attributed signups
8. Collaboration requests and successful connections

Never combine page views with signups, or pending submissions with published supply. Report counts with date ranges and event definitions.

## Zero-budget execution cadence

- Daily: review real signup/submission queues, resolve broken journeys, and publish one useful founder update.
- Twice weekly: make one useful contribution in a relevant maker/creator community, following its current self-promotion rules.
- Weekly: publish one creator story only with consent, one practical guide, and a short metrics review.
- Monthly: remove low-value pages, inspect search queries and improve pages that already attract qualified visits.

## Release gates

- Gate 1: RLS, admin authorization, public/private field boundaries verified.
- Gate 2: privacy notice and analytics data handling verified.
- Gate 3: stable public creator profiles and safe sharing.
- Gate 4: collaboration request workflow and abuse controls.
- Gate 5: server-verified referral attribution and fraud rules.
- Gate 6: only then consider rewards or payments.

## Immediate implementation order

1. Audit Supabase policies and the analytics Edge Function using the connected Supabase project; repository source alone cannot prove deployed configuration.
2. Add a privacy notice route after confirming the actual data practices.
3. Implement public creator profile routes with a strict public-field allowlist.
4. Add onboarding progress and useful empty states.
5. Implement collaboration requests with RLS and abuse controls.
6. Add server-confirmed funnel events and a simple owner metrics panel.
7. Run a small founding-creator pilot; measure activation and retention before expanding outreach.

## Handoff rules

- Do not deploy, spend money, publish external posts, send outreach, or activate rewards without the required authorization.
- Keep changes in isolated branches and reconcile against the latest main because other workstreams are committing concurrently.
- Every handoff must include exact files, commit SHA, verification performed, blockers and next task.


## Live Supabase configuration audit (2026-12-06)

Project `twvizbytajcehvfeephj` was confirmed `ACTIVE_HEALTHY`. The live database was inspected read-only.

### Network RLS policies observed

- `network_posts`: anonymous and authenticated reads are limited to published rows; authors can read their own rows; admin claim can read all. Inserts require the caller's own `auth.uid()` and `status='pending'`. Updates are restricted to an author's pending rows or an admin.
- `network_comments`: public reads require the comment and parent post to be published; authors can read their own rows; admin can read all. Inserts require the caller's own ID, pending status and a published parent post. Updates are admin-only.
- `network_creator_profiles`: public reads require `is_published=true`; owners can read their own private row; admin can read all. Inserts require the caller's own ID and unpublished status. Updates are owner/admin only.
- `network_service_listings`: public reads require published status; owners can read their own rows; admin can read all. Inserts require the caller's own ID and draft/pending status. Updates are owner/admin only.
- `network_post_reactions`: reads are limited to reactions on published posts; insert/delete are owner-bound.
- `network_referral_codes`: owner/admin read; inserts require matching owner ID.
- `network_referral_events` and `network_reward_ledger`: read policies restrict records to the relevant owner or admin. No reward-issuance policy was observed in the inspected policies.

Admin authorization in these policies uses the JWT `app_metadata.role='admin'` claim, not user-editable profile metadata. The dashboard performs a matching UI check. This is materially better than relying on a client-side check alone.

### Analytics Edge Function observed

- `selene-site-analytics` is active with JWT verification disabled, as expected for anonymous page analytics.
- It allows only the two Selene production origins, accepts POST/OPTIONS, limits request size, allows a fixed event-name set, strips query strings from page paths, validates/sanitizes referrer host and UTM source, and inserts only event name, page path, referrer host and UTM source.
- The browser script currently emits page views and CTA clicks. No account ID, email, raw IP or full referrer URL is included in the event insert.
- The function uses the service-role key server-side to insert into `selene_site_events`; the key is not present in the browser script.
- The rate limiter uses in-memory per-instance state and the forwarded IP header. Treat it as a lightweight abuse throttle, not a durable global limit. CORS origin checks are not authentication and do not stop non-browser clients from spoofing an Origin header.

### Advisor findings requiring interpretation

Supabase's security advisor reports GraphQL-schema visibility warnings for some public and authenticated tables, including several Network tables. These warnings mean the objects are discoverable through the GraphQL schema because the roles have SELECT grants; they do not, by themselves, prove that private rows bypass the RLS policies listed above. Keep row-level tests as the security gate and review whether GraphQL should be enabled for these tables at all.

The advisor also reports 13 tables with RLS enabled and no policies, including `selene_site_events` and several finance/ledger-related tables. With RLS enabled and no policies, ordinary API roles are denied row access; this may be intentional for service-role-only tables. Confirm intended service access and keep those tables private.

### Still not verified

- No live anon/authenticated adversarial test was run against each table.
- No privacy notice or retention schedule was verified.
- No production analytics volume or acquisition conversion was inferred.
- No database policies, grants, function code or production settings were changed by this audit.


## Remediation completed: creator self-publication restriction (2026-12-06)

A live-policy review found that the former owner/admin UPDATE policy let a creator change their own `is_published` field to true through a direct database request, bypassing the intended owner-review workflow.

The policy was replaced by migration:
- Version: `20261205185349`
- Name: `restrict_creator_profile_publication_to_admin`
- Policy: `network_creator_owner_or_admin_update`

The new `USING` and `WITH CHECK` conditions require a creator's row to belong to their authenticated user ID and remain `is_published=false`. The server-managed `app_metadata.role='admin'` condition remains the only route to update a published state.

Verification performed:
- Migration is present in Supabase migration history.
- A fresh `pg_policies` read confirms the new owner and admin conditions in both `qual` and `with_check`.
- The owner dashboard still has the admin-only publication action.

Remaining test: run an end-to-end authenticated-user test with a disposable test account and a temporary unpublished profile, verifying that an owner cannot self-publish and an admin can publish. No suitable disposable profile was created during this read-only verification pass.
