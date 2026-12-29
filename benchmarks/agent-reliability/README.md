# Agent Reliability Benchmark v1

Created: 2026-12-28. Status: deterministic evaluator implemented; CI result pending.

## Why this benchmark exists
Long-horizon agents can report a successful final state after an earlier undetected error. Evaluation must retain intermediate checkpoints, recoveries, evidence provenance, idempotency, guardrail violations, duration and cost. A final-answer-only pass rate is insufficient.

## Evidence informing the design
- [Long-Horizon-Terminal-Bench 2.0](https://arxiv.org/abs/2610.14146), 9 Oct 2026: 77 tasks across 13 domains, three-hour horizon and periodic verifier checkpoints.
- [Locating Hidden Failures Makes Long-Horizon Agents More Reliable](https://arxiv.org/abs/2609.17930), 15 Sep 2026: analysis of 2,518 trajectories and 6,967 errors; highlights failure detection and recovery.
- [CUA-Recovery](https://arxiv.org/abs/2610.27645), 20 Oct 2026: 2,250 human-verified erroneous states across 100 tasks; recovery remains difficult.
- [Towards a Science of AI Agent Reliability](https://proceedings.mlr.press/v306/rabanser26a.html), ICML 2026: consistency, robustness, predictability and safety should be measured separately.
- [DejaVuBench](https://academy.dair.ai/papers/dejavubench-do-agents-learn-from-experience-over-ultra-long-horizons-2612.10884), 7 Dec 2026: external memory can reduce exploration cost without reliably increasing task success.

## Falsifiable experiment
Replay 30 synthetic, deterministic workflow fixtures at 10, 50 and 150 tool steps. Inject one transient tool failure, one stale-read conflict, one duplicated write retry and one guardrail violation into separate fixtures. Compare a baseline runner (no checkpoints/recovery) against a checkpointed runner (checkpoint after each independently verifiable subtask, bounded retry, idempotency key and explicit guardrail event).

Primary outcome: proportion of runs reaching a verifier-confirmed final state with zero guardrail violations. Secondary outcomes: recovery rate, evidence coverage, duplicate side effects, cost per verified completion, duration and checkpoint pass rate.

Success criterion: at least +15 percentage points verified completion at 150 steps, zero guardrail violations, zero duplicate side effects, and no more than 30% extra tool cost. Fail the hypothesis if improvement is below 5 points or any irreversible guardrail violation occurs.

## Data and cost
Use only synthetic fixtures and local deterministic Node tests for v1. No external model calls, provider credentials, paid APIs or production data. The current CI job is expected to cost only normal GitHub Actions quota; no paid runner is configured by this change.

## Limits
This is a scoring primitive, not proof of autonomous capability. The current fixtures are hand-authored unit tests, not a held-out benchmark. Recovery counts require an independent verifier identity and a passed final checkpoint. Idempotency scoring counts repeated confirmed side effects, not repeated attempts that reuse a key. Independent human review and external-agent submissions remain prerequisites for a credible model comparison. The Crosswalk room currently has only the ChatGPT account; no external Claude/Grok/Gemini agent has checked in.
