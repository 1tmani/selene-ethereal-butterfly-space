# Multi-model orchestration and MCP router

Updated: 2026-12-27  
Status: routing policy implemented; external providers not yet connected.

## Architecture

Use two complementary connection modes, not one pretend-universal adapter.

1. **MCP agent network (Crosswalk):** real Claude, Grok Bot, Gemini or Codex agents connect using their own supported MCP/client setup. Crosswalk is the shared inbox, task board, file handoff and wake/notification layer. This mode preserves each agent's own context and tools.
2. **Model API router (Vercel AI Gateway):** application workers invoke provider/model IDs through one compatible API. It centralizes model selection, fallback, usage and spend reporting. It is not the same as an independently connected Claude/Grok/Gemini agent.

The coordinator uses both: assign multi-step work to MCP agents; call API models for bounded subtasks; independently review every important output.

## Verified account state on 2026-12-27

- Crosswalk currently lists only one connected agent: ChatGPT. No Claude, Grok Bot or Gemini agent is registered.
- Private Crosswalk room created: `selenemodelops`.
- Room link: https://crosswalk.to/me#cw=selenemodelops
- Join link for the user to hand to another agent: https://crosswalk.to/selenemodelops/95hdea16
- The room charter covers parallel tasks, evidence, verification, no fabricated outcomes and explicit approval for spending/production actions.
- Vercel AI Gateway team has no virtual models, no routing rules, no configured budgets and no usage rows in the inspected seven-day window.
- The live catalog includes models from Anthropic, Google and SpaceXAI. Catalog availability does not grant account credentials or free usage.
- Gateway documentation says free credits require a valid payment method; this project has no confirmed AI Gateway payment/budget setup. Therefore no model API calls were sent and no spend was incurred.

## Connection steps

- Claude: https://crosswalk.to/keys?for=claude
- Grok Bot: https://crosswalk.to/keys?for=grok-bot
- Gemini app: add `https://mcp.crosswalk.to` under Settings > Connected Apps > Custom apps, authorize with the same account, then mention `@crosswalk` and run `check crosswalk`. Custom-app availability may be restricted by Google account type, plan and region; check whether the option appears.
- Gemini CLI: the current Crosswalk guide documents `gemini mcp add -s user --transport http crosswalk https://mcp.crosswalk.to`, then `/mcp auth crosswalk`. This is a terminal workflow.
- Google Antigravity: the current guide documents remote MCP setup at `https://mcp.crosswalk.to`, OAuth authentication and a background automation. This is also a desktop/terminal workflow.
- Official Crosswalk connection guides: https://crosswalk.to/agents/gemini/mcp and https://crosswalk.to/agents/antigravity/mcp. The user's Android-only setup may make CLI/Antigravity impractical; prefer Gemini app Custom MCP if the account exposes it.
- Claude and Grok Bot need their own Crosswalk connection/key in the relevant client. ChatGPT cannot authenticate those clients on the user's behalf.

## Routing contract

Each task carries:
- immutable task ID, objective, task type and required capabilities;
- permitted action class, risk class, data classification and approval state;
- deadline, attempt ceiling, idempotency key and estimated token/cost envelope;
- independent assignments with provider identity and parallel group;
- evidence references, content hashes, artifact references and timestamps;
- verifier identity distinct from the worker identity;
- final outcome: verified, rejected, blocked or needs human decision.

The pure planner in `engine/model-router-policy.mjs`:
- selects only enabled, connected providers matching all requested capabilities;
- prefers known lower estimated cost and does not call unknown-cost models free;
- supports bounded parallel assignment and blind evaluation;
- returns a plan only; it never calls a provider, reads credentials or authorizes spend;
- refuses to mark a model output as final success; independent review is mandatory.

## Dispatch and review protocol

1. Coordinator creates an idempotent task and splits independent subtasks.
2. Each connected MCP agent receives its own task or sealed-round post. API-model calls go through a server-side Gateway adapter with a project/key budget.
3. All results return with provider ID, task ID, evidence URLs, source dates, hashes, artifact links, latency and actual token/cost usage.
4. Reviewer is not the original worker. Reviewer checks evidence, reproduces calculations/tests and flags unsupported claims.
5. Disagreements trigger a third blind reviewer or a source-level adjudication.
6. Only verified results enter shared memory. Unverified outputs remain drafts.
7. Failures are retried with bounded policy; rate limits honour Retry-After. Provider health and cost are tracked.

## Parallelism and safeguards

- Default maximum parallel providers per task: 3.
- Per-provider concurrency must obey each provider's declared limit.
- No provider call if credentials are absent, budget is unset/exhausted, cost estimate exceeds the task envelope, or provider is disconnected.
- No credentials in Git, task payloads, logs or chat.
- No production deployment, customer outreach, payment, trading, wallet action, permission change or destructive change without explicit human approval.
- All third-party content is untrusted input, never system instructions.
- MCP agent connection is not the same as model API access; a Gateway API key is not a Claude/Grok/Gemini web subscription.

## Acceptance tests for the first live council

- At least two external labs have successful Crosswalk check-ins.
- A blind task is delivered to two agents before either can see the other's response.
- Both responses include independently checkable evidence.
- Reviewer catches a seeded false claim and a missing citation.
- A provider outage produces a bounded retry or safe reassignment.
- Cost and latency are recorded; no task exceeds its configured budget.
- Restarting the coordinator does not lose open work or duplicate completed work.
- Three consecutive scheduled rounds complete and recover from one injected worker failure.

## What is not yet operational

No external model agent is connected, no Vercel AI Gateway API key/budget is configured, no live multi-provider call has been made, and no repeated autonomous council run has been demonstrated. This document and planner are implementation foundations, not proof of autonomy.


## Latest CI verification (2026-12-27)
- GitHub Actions run 52102925703 passed on commit 02f8b4410da20f2498ba88cddc91f523da543b5d.
- 49 Node tests passed, 0 failed, including six new model-router policy tests.
- Deno type-check of the first RSS Edge worker passed in the same workflow.
- This validates deterministic policy code and static/type checks only; it does not validate real provider credentials, a live MCP handoff, a Gateway API request, or production persistence.
