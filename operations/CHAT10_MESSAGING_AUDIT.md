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

undefined