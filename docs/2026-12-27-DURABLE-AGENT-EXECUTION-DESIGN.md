# Durable agent execution: persistence and queue design

Status: design proposal only. No production database objects have been created or changed.

## Why this is the next blocker

The current agent-runtime module defines deterministic in-memory task, evidence and approval rules. It explicitly does not persist state, authenticate workers, schedule jobs or call models. Inspection of the connected Supabase project found 50 public application tables and no dedicated agent task, evidence, checkpoint or worker-lease tables. The pgmq extension is present in the extension catalogue but is not installed. Existing application tables should not be repurposed as a job queue.

Supabase documents Queues as a Postgres-native durable message queue built on pgmq, with message visibility windows, retryable delivery and archival:
- https://supabase.com/docs/guides/queues
- https://supabase.com/docs/guides/queues/quickstart
- https://supabase.com/docs/guides/database/extensions/pgmq

A queue visibility window is a lease, not proof that an external side effect ran exactly once. A worker can complete an external action and crash before acknowledging the message. All handlers therefore need idempotency keys and an action-intent ledger.

## Proposed architecture

1. Private task store: task identity, objective, action class, risk, status, attempt budget, owner/tenant, idempotency key, schedule, result reference and timestamps.
2. Append-only task events: every state transition records prior state, new state, actor, timestamp, reason and correlation ID.
3. Evidence store: source URI, content hash, claim, evidence type, confidence, capture time, verifier and verification result. Model output is not independently verified evidence.
4. Approval store: action scope, requester, human approver, expiry, one-time consumption timestamp and linked action intent.
5. Checkpoint store: workflow version, step index, serialized safe checkpoint, input/output hashes and last successful step. Never store secrets or raw credentials.
6. pgmq queue: queue message contains only opaque task ID, tenant ID and schema/version marker. Durable task data stays in the private task store.
7. Edge worker: reads a leased message, loads task state, checks policy/budget, executes one bounded step, records evidence/checkpoint, and acknowledges or archives only after the durable state transition succeeds.
8. Independent verifier: evaluates acceptance criteria using a separate actor/process and trusted evidence. A worker cannot verify its own success.
9. Observability: queue depth, oldest-message age, retry count, lease expiry, dead-letter count, cost, latency, intervention rate and verified completion rate.

## Database boundary

- Put agent tables and worker RPCs in a non-exposed schema such as agent_private.
- Keep browser clients away from queue tables and privileged worker functions.
- Enable RLS on exposed tables; grant only the minimum required privileges.
- Use a server-side worker identity. Never ship Supabase service-role credentials to the browser.
- Prefer SECURITY INVOKER functions. If SECURITY DEFINER is unavoidable, put it in a non-exposed schema, pin its search_path, validate identity/scope inside the function and revoke default PUBLIC execution.
- Keep approval consumption and creation of the corresponding action intent in one database transaction. A conditional update must require matching task ID, action class, human approver, unexpired status and consumed_at IS NULL.
- Use unique constraints for idempotency keys and provider action IDs.
- Bound payload size, worker concurrency, retries, execution time and per-task spend.
- Redact secrets and sensitive user data from logs.

## Failure and recovery semantics

- Read from pgmq with a visibility timeout long enough for one bounded unit of work.
- Save a checkpoint after each completed step, not only at the end of a long workflow.
- Use an explicit error taxonomy. Retry only transient failures; do not retry policy denials, invalid input, authentication failures, missing approvals or exhausted budgets.
- Use bounded exponential backoff with jitter and respect provider Retry-After.
- After the attempt budget is exhausted, move the task to a terminal failure/dead-letter path and preserve the full diagnostic trail.
- Make every external side effect idempotent. If the external provider has no idempotency support, require a reconciliation check before retrying.
- On worker restart, recover from the last durable checkpoint and re-check current policy, approvals and budget before continuing.

## Proposed first queue

Start with read-only research tasks only: fetch bounded public sources; preserve URL, publication time, retrieval time and content hash; extract claims separately from evidence; deduplicate by normalized source URL and content hash; score novelty, impact, feasibility, cost and source quality; require independent verification before marking a finding complete.

Do not initially enable customer messaging, publishing, payments, trading, permission changes or production deployment. Those action classes remain approval-gated.

## Rollout gates

1. Review current Supabase security advisor findings before changing exposed schemas or grants.
2. Confirm Data API exposure settings and existing RLS policies.
3. Enable pgmq only after a reviewed migration exists and its access model is tested.
4. Implement and test atomic task creation, claiming, checkpointing, retry scheduling and approval consumption.
5. Run duplicate-delivery, worker-crash, lease-expiry, stale-approval, budget-exhaustion and concurrent-worker tests.
6. Deploy to an isolated preview/staging environment first.
7. Run read-only research workloads and measure verified completion, unsupported claims, recovery, cost and p95 latency.
8. Expand action permissions only after relevant safety and reliability gates pass.

## Current verified facts and blockers

- Connected Supabase project is active and reports PostgreSQL 17.
- The public schema currently contains 50 application tables.
- No dedicated agent task/evidence/checkpoint queue tables were found in the public schema.
- pgmq appears in the available extension catalogue; its installed version is null, so it is not currently enabled.
- Supabase security advisors report RLS-enabled tables without policies and GraphQL exposure warnings. These need a table-by-table access review; they are not automatically proof of exploitable data access.
- No production schema changes, queue creation, worker deployment or model-provider connection has been made.
