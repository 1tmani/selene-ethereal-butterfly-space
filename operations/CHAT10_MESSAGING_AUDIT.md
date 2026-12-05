# Chat 10 — Selene Network Messaging Audit

Audit date: 2026-12-06
Repository: `1tmani/selene-ethereal-butterfly-space`
Branch: `main`

## Scope

Read-only review of `network.html`, `network-dashboard.html`, and the live Supabase schema and policies for `network_conversations` and `network_messages`. No database or production changes were made.

## Verified current state

- The Network page already contains a private inbox, conversation list, message thread, and message composer.
- Messages are limited in the browser to 4,000 characters; the database also checks non-empty trimmed bodies and a 4,000-character maximum.
- Conversation reads are restricted by RLS to the two participants.
- Message reads are restricted by RLS to participants in the related conversation.
- Message inserts require `sender_id = auth.uid()` and membership in the referenced conversation.
- `network_create_conversation` validates an authenticated caller, rejects self-messaging, validates message length, checks that the target account exists, canonicalizes participant order, and creates the conversation plus first message.
- `network_mark_conversation_read` checks that the caller is a participant before marking incoming messages read.
- Both conversation tables have RLS enabled.
- The UI itself warns that block/report tools are not yet available.

## Gaps and risks

1. **No member block/report workflow.** This is the clearest user-safety gap. The current UI explicitly discloses it.
2. **No conversation deletion or archive controls.** No such controls were found in the inspected page.
3. **No message edit/delete workflow.** The inspected UI exposes send/read only.
4. **No visible anti-spam controls.** The inspected client has a length cap but no visible per-user send cooldown or recipient-level rate limit. This does not prove there is no external rate limit; it remains unverified.
5. **Security-definer RPCs need privilege review.** Both RPCs are SECURITY DEFINER and set a fixed search_path. Their function bodies check `auth.uid()` and participant constraints, which is positive. Execute grants and ownership should still be reviewed before expanding the feature.
6. **No end-to-end two-account test was performed.** RLS policies and function definitions were inspected, not tested using separate member sessions.

## Recommended next implementation sequence

1. Add a block/report model with server-enforced authorization and a minimal report reason taxonomy.
2. Enforce blocking in both conversation creation and message sending, not only in the UI.
3. Add per-user send throttling and basic abuse monitoring.
4. Add owner moderation access to reports with strict role checks and audit timestamps.
5. Add clear member-facing controls and privacy/help copy.
6. Test with two ordinary accounts plus a non-participant account: allowed reads/writes, denied cross-account reads/writes, blocked-member denial, and report visibility.
7. Only then expand messaging discovery or add richer notifications.

## Release and safety status

- This audit is documentation only.
- No schema, RLS policy, RPC, payment, reward, or production deployment was changed.
- The current production deployment status remains separate from GitHub source status. Vercel's previously recorded daily deployment quota blocker must be cleared before a source change can be called live.

## Next highest-value task

Inspect the exact migration history and RPC execute grants, then design the smallest block/report schema and server-side enforcement as a reviewed migration. Do not weaken RLS or add client-only safety controls.
