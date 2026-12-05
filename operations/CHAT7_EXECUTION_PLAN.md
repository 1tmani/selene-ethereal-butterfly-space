# Chat 7 — Selene Operations & Engineering Plan

Last updated: 2026-12-06

## Operating role
Act as Selene's operations and technical development lead. Coordinate product integrity, engineering, growth, partnerships and research as one portfolio. Prefer small, reversible, testable changes. Preserve the existing brand, routes, assets and working functionality.

## Repository baseline
- Repository: `1tmani/selene-ethereal-butterfly-space`
- Branch: `main`
- Public website: https://www.seleneetherealbutterfly.space/
- Main entry points: `index.html`, `network.html`, `network-dashboard.html`, `business.html`, `software.html`, `vault.html`, `space.html`, `guide.html`, `space-guide.html`.
- Selene Network uses Supabase project `twvizbytajcehvfeephj` with a public publishable key in the browser. Never expose service-role credentials or private secrets.
- Existing Network page implements member authentication, moderated posts/comments, reactions, creator profile submissions, approved service listings, referral-code creation, and a daily creative prompt.
- Owner workspace checks the server-managed `app_metadata.role = admin` claim and provides moderation queues for posts, comments, creators, services, and referral/reward records.

## Chat 7 code-audit findings
1. The referral query parameter is saved in browser local storage as `selene_pending_referral`, but the inspected Network page does not consume that value to create a referral-attribution event. Referral links/codes exist; end-to-end attribution is not yet verified.
2. Referral rewards are correctly described as inactive pending attribution and fraud controls. Keep rewards disabled.
3. Creator profiles are submitted unpublished and require owner review. Preserve this moderation boundary.
4. Service listings are submitted with pending status and only published listings appear in the public directory. Preserve this moderation boundary.
5. The owner workspace says access is protected by Supabase app metadata and database RLS. Verify the actual database policies before adding any new private tables or actions.
6. Private messaging is not present in the inspected public Network page or owner workspace. Treat it as a new feature, not an existing live capability.
7. The previous Vercel quota blocker is recorded in earlier handoff notes. A source commit is not proof of deployment; independently verify production after any future release.

## Chat 7 implementation update

- Added `supabase/functions/network-referral-attribute/index.ts` and deployed Edge Function `network-referral-attribute` (active, version 1, JWT verification enabled).
- Updated `network.html` to retain a referral code from the landing URL and submit it after the member has an authenticated session.
- The endpoint validates the user JWT server-side, resolves the referral code using server credentials, rejects self-referrals, and inserts a single pending attribution event. The database unique index on `referred_user_id` prevents multiple referral attributions for one account.
- Referral events remain pending. No rewards, cash, prizes, credits or payouts are issued or enabled by this change.
- Source commits: `5de43084cd28e62ad1105d5fa4daf96c6c70c021` (function source), `7ea5c2127c449132bc3134166eb3e58abf9061b3` (Network integration).
- Verification: Supabase reports the Edge Function active at version 1 with JWT verification enabled; the deployed function source was returned by the Supabase control plane. End-to-end browser signup/referral testing and production website deployment have not yet been verified.

## Chat 7 messaging implementation update

- Applied Supabase migration `selene_network_private_messaging`: private 1:1 conversations and messages, participant-only RLS, message length constraints, unique participant pairs, and authenticated RPCs to create a conversation and mark incoming messages read.
- Applied `selene_network_message_activity_timestamp`: new messages automatically update conversation activity ordering.
- Added repository migrations under `supabase/migrations/` for both changes.
- Added a member inbox to `network.html`: list conversations, open a thread, send messages, start a private conversation from a published creator profile, and mark incoming messages read.
- Verified live table grants: authenticated members can read conversations/messages and insert messages; anonymous users cannot read messages or invoke the create-conversation RPC.
- Verified RLS is enabled on both messaging tables and policies restrict reads and inserts to conversation participants.
- Verification limits: no authenticated two-account end-to-end test has been run; no block/report/moderation or attachment support exists; production website deployment has not been confirmed.

## Release verification update

- Checked the linked Vercel production project `selene_omega_final_fixed`: latest recorded production deployment is READY but points to older commit `b3c1e53ea11a2f19d8d51c4e27a6ff62de82c812`.
- Attempted a production deployment of current main commit `891dfb0873cbb85960332e1d7e4b46de4e8aa774`. Vercel rejected the request with HTTP 402, quota `api-deployments-free-per-day`, retry after 24 hours. No project plan, billing, or security settings were changed.
- Current source and database changes remain committed/applied; the public production site does not yet include the latest Network changes.

## Priority queue
### P0 — Integrity and release readiness
- Inspect all existing Network SQL migrations and RLS policies before schema changes.
- Confirm owner-role enforcement, profile privacy, and service/post moderation policies.
- Run route/link, mobile layout, console, form-validation and accessibility checks.
- Keep built, configured, tested, deployed and production-verified as separate statuses.

### P1 — Network completion
- Finish referral attribution with server-side validation, self-referral prevention, duplicate protection, event auditability and abuse review. Do not enable rewards until the full lifecycle and public terms are verified.
- Design private messaging only with participant-scoped RLS, block/report controls, abuse limits, retention rules and safe notification behavior.
- Complete creator profile review and searchable service discovery.
- Define storefront product, seller, fulfillment, refunds and support models before enabling transactions.

### P2 — Growth and revenue
- Improve useful SEO pages and internal discovery without thin or duplicate content.
- Maintain a sourced partner register: official programme, eligibility, contact source, status, personal link/code, terms verification and follow-up state.
- Prepare outreach drafts only; do not send without approval.
- Test buyer demand for a clearly scoped digital deliverable before building payment complexity.
- Count only verified analytics events and conversions.

### P3 — Selene Prop and Space Network
- Maintain dated, official-source prop-firm research and clearly label estimates/simulations.
- Keep account provisioning, checkout, rewards and payout claims disabled until integrations, terms, eligibility and fulfillment are verified.
- Preserve Space Network tools and validate source freshness, units, coordinates and error states.

## Autonomy and safety boundaries
- Routine reversible code and documentation changes in this repository may proceed without repeated approval.
- No spending, billing changes, external messages, applications, KYC, purchases, financial/legal commitments, credential exposure, trading-account changes, or activation of payments/rewards without explicit approval.
- Never claim a task is running continuously in the background. Resume work when an active session or scheduled automation invokes it.
- Report exact paths and commit IDs, tests actually run, deployment state, blockers and next priority.
