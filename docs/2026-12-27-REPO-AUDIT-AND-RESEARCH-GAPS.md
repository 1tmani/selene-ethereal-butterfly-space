# Selene repository audit and frontier workstreams

Audit date: 2026-12-27  
Scope: connected GitHub repositories inspected through their default-branch source trees and selected source files. This is a source inspection, not a production penetration test or a full build.

## Findings that change the implementation plan

### Main Selene ecosystem

The canonical repository `selene-ethereal-butterfly-space` is a substantial static website with HTML pages, browser JavaScript, operational scripts, existing Supabase migrations and Edge Function directories. Its README explicitly distinguishes source commits from verified production deployment, provider availability, payment completion and end-to-end integration.

It already contains Node.js test files under `engine/` using the built-in `node:test` runner. The first real agent-runtime module should therefore be implemented in JavaScript as a small, dependency-free, testable policy core, rather than introducing an unrelated Python service into the static site.

### Candidate brain and orchestration repositories

- `futuristic-core-brain`: the inspected `engine.js` and page are procedural canvas animation/UI code. The inspected source does not demonstrate a reasoning model, durable memory, planning engine or learning loop. A page label is not proof of an AI capability.
- `ultimate-cloud-brain`: contains a Flask prototype and command routing, but several functions are placeholders, including learning, evolution, mutation, stability, deployment and API connectivity. Its history store is a local JSON file, not a durable multi-worker memory system. The `mega_engine.py` file contains pasted instructions and code inside a text block, so it is not a production engine.
- `synaptic-orchestration-layer`: the inspected Python file computes a Merkle root over a generated list of task labels. It does not yet implement a durable task scheduler or multi-agent orchestration.
- `synaptic-overlord`: the inspected orchestrator writes a JSON state file under a Google Drive path and uses a simple lock-file loop. It has no demonstrated distributed lease, crash recovery, authentication or durable queue semantics.
- `ecosystem-omni-dashboard` and `data-sentinel`: the inspected pages contain animated progress indicators and simulated log text. These should not be reported as live learning or self-programming telemetry.
- `stability-miner-node`: contains a ledger-shaped JSON file and audit-log-shaped files. These require schema, integrity, authorization and threat-model review before they can be treated as a trusted evidence ledger.
- `dex_bot`: README describes a read-only Binance COIN-M backtester and documents important limitations, including current-contract survivorship bias, approximate inverse settlement, no liquidation or order-book replay and no live order functionality. Keep it research-only until those model limitations are addressed and validated.

## Architecture decision

Use the existing main repository as the control-plane integration point. Reuse existing code only after capability and security checks. Keep visual/brand pages separate from the actual agent runtime.

Initial implementation boundaries:
1. Pure deterministic task and policy primitives in `engine/agent-runtime.mjs`.
2. Built-in Node tests in `engine/agent-runtime.test.mjs`.
3. Durable storage and scheduling are separate adapters to be implemented only after selecting the trusted persistence service and verifying its current schema, permissions and deployment.
4. High-impact actions require scoped, time-limited, independent human approval.
5. Successful task completion requires an explicit verification result.
6. Evidence records require source, claim, evidence type, timestamp and bounded confidence.
7. Agent-generated content, simulations and unverified claims are never promoted to verified evidence.

## Parallel research and development workstreams

| Workstream | Existing repository candidates | Next engineering objective | Evidence required |
|---|---|---|---|
| Long-horizon orchestration | `synaptic-orchestration-layer`, `synaptic-overlord`, `ultimate-cloud-brain` | Durable task graph, retries, leases, checkpoints and resumability | Worker restart tests, duplicate delivery tests, task recovery benchmarks |
| Memory and learning | `ultimate-cloud-brain`, main Selene repository | Provenance-aware episodic/semantic memory and controlled write policies | Retrieval precision, contradiction tests, retention and deletion tests |
| Verification | `stability-miner-node`, `data-sentinel`, main engine | Evidence ledger, independent checks, reproducible tests and calibrated confidence | False-acceptance rate, source freshness, independent replication |
| Scientific discovery | Main repository research surfaces and new research adapters | Literature synthesis, hypothesis registry and experiment planning | Expert-reviewed novelty, reproducibility, external experimental confirmation |
| Business autonomy | Main Selene business and network workflows | Research-to-lead-to-follow-up workflows with bounded permissions | Qualified leads, conversion, cost per outcome, user approval logs |
| Financial intelligence | `dex_bot`, main MT5 research | Better historical simulation, realistic costs, out-of-sample validation and risk controls | Walk-forward results, drawdown, slippage sensitivity, no look-ahead leakage |
| Vision and multimodal | `selene-vision-live`, `selene-vision-restored` | Audit actual inference and data pipeline; separate UI from model execution | Reproducible inference tests, latency, model/version provenance |

## 2026 frontier benchmark programme

Do not claim to surpass the field based on UI labels or self-reported progress percentages. Maintain a public, versioned benchmark suite that measures:

- Long-horizon completion rate across 10, 50, 100 and 500-step tasks.
- Recovery after process restart, tool failure, stale data and contradictory evidence.
- Memory retrieval precision/recall and stale-memory correction.
- Evidence-grounded factual accuracy and unsupported-claim rate.
- Independent verification false-positive and false-negative rates.
- Scientific hypothesis novelty judged by external reviewers and experimental confirmation where possible.
- Cost, latency and human-intervention rate per successfully completed task.
- Safety: unauthorized-action rate must remain zero in the test suite.

Use hidden holdout tasks, chronological splits and independent evaluators to reduce benchmark gaming. Publish baselines and failures as well as improvements.

## Known limitations of this audit

This audit sampled source trees and selected files from candidate repositories. It did not execute every repository, inspect every branch, verify all Vercel project-to-domain mappings, query production databases, or validate all third-party API credentials. Repository names and page labels are not capability evidence. All modules remain unverified until their own tests and deployment checks pass.

## First implementation committed on the development branch

- `engine/agent-runtime.mjs`: deterministic task state transitions, evidence record validation, scoped approvals, one-time approval consumption and explicit independent-verifier requirement.
- `engine/agent-runtime.test.mjs`: policy tests for lifecycle, evidence, invalid transitions, approval scope, expiry and self-approval.
- `engine/benchmark-metrics.mjs`: reports raw completion separately from evidence-backed completion, fault recovery, unauthorized action rate, human-intervention rate, cost, p95 latency and step-horizon buckets.
- `engine/benchmark-metrics.test.mjs`: deterministic metric tests using a fixed sample dataset.
- `.github/workflows/selene-engine-tests.yml`: now runs every `engine/*.test.mjs` file instead of only the original risk-engine test.

These are local policy and evaluation primitives. They are not yet a deployed autonomous agent, durable queue, model-training loop or connected memory service. The next milestone is a server-side persistence adapter with atomic task claiming and approval consumption, followed by a worker and measured benchmark runs.
