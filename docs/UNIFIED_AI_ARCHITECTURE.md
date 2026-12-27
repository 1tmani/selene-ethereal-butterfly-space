# Unified Autonomous Intelligence Platform

## Objective

Evolve the existing Selene ecosystem into one coordinated, evidence-driven AI platform by reusing and integrating existing repositories. Do not create duplicate products when an existing repository can be extended.

## Operating principles

1. Preserve existing production pages, domains, customer workflows, and data.
2. Treat repository names as hypotheses, not proof of implemented capability. Audit source code and tests before assigning a service a production role.
3. Separate verified functionality, prototypes, simulations, and planned features in both UI and reports.
4. Use small, reviewable feature branches and pull requests. Never push experimental work directly to production.
5. Keep credentials in server-side environment variables or secret stores. Never expose secrets in browser bundles, logs, commits, or reports.
6. Default to read-only research and sandbox execution. Financial execution, payments, account changes, publishing, and destructive actions require explicit authorization and hard limits.
7. Every agent action must have an owner, purpose, input evidence, output, timestamp, status, and traceable result.
8. Do not claim autonomous operation between sessions unless a real scheduler, worker, persistence layer, and monitoring path are deployed and verified.

## Target architecture

### 1. Control plane
A single authenticated dashboard for agent status, task queues, approvals, budgets, health, deployments, and audit history. The existing Selene ecosystem and dashboard are the first integration surface.

### 2. Orchestrator
A durable task coordinator that decomposes objectives, assigns bounded work to specialist agents, tracks dependencies, retries transient failures, and escalates blocked tasks. Prefer durable jobs/workflows over browser-session memory.

### 3. Persistent memory and evidence store
Store structured project facts, decisions, experiments, source citations, code changes, test outcomes, and lessons. Memory records must include provenance, confidence, timestamps, and expiry/revalidation rules. Support correction and deletion. Never turn an unverified model inference into a fact.

### 4. Specialist agents
- Research agent: source discovery, extraction, comparison, and evidence-backed reports.
- Business agent: lead qualification, customer research, sales workflow support, and revenue reporting.
- Financial research agent: market data analysis, backtesting, risk measurement, and paper/demo workflows.
- Scientific discovery agent: literature synthesis, hypothesis tracking, and reproducible experiment planning; no claims of laboratory validation without real experiments.
- Engineering agent: repository inspection, issue decomposition, code changes, tests, and pull-request preparation.
- Verification agent: independent checks of evidence, calculations, code, security boundaries, and agent outputs.

### 5. Verification and safety layer
Require schema validation, source provenance, independent calculations where practical, automated tests, security checks, policy checks, and explicit approval gates for consequential actions. A failed check blocks promotion and creates a repair task.

### 6. Learning loop
Capture predictions before outcomes, compare them against measured results, classify failure causes, and propose changes. Do not silently rewrite historical records or optimize against leaked future data. Every strategy or model change must be versioned and evaluated against a held-out baseline.

### 7. Execution and deployment
Run untrusted code in isolated environments with resource limits. Deploy only after checks pass. Use staged previews and explicit promotion. Monitor health, error rates, costs, and rollback readiness.

## Existing repository candidates to audit

These names were found in the connected GitHub account. Their actual capabilities must be confirmed from source before integration:
- `selene-ethereal-butterfly-space`: current ecosystem, website, network workflows, owner dashboard, space research, and business/prop-firm areas.
- `futuristic-core-brain`, `ultimate-cloud-brain`: possible reasoning and memory foundations.
- `synaptic-orchestration-layer`, `synaptic-overlord`, `SYNAPTIC_OVERLORD_V10_LIVE`: possible orchestration/agent experiments.
- `ecosystem-omni-dashboard`, `data-sentinel`, `stability-verification-utility-579`, `stability-verification-utility-482`: possible dashboard, data, and verification modules.
- `quantum-velocity-node`, `auto-liquid-infra-318`, `auto-liquid-intelligence-875`: possible compute and finance-related experiments.
- `dex_bot`: read-only Binance COIN-M backtesting research. Preserve its stated limitations; do not add live trading.
- `selene-vision-live`, `selene-vision-restored`, `selene-gaming-engine-live`: separate vision and gaming product lines unless source audit demonstrates shared infrastructure.

## Implementation sequence and definition of done

### Phase 0: Inventory and recovery
- Enumerate all repositories, branches, deployment links, and connected data services.
- For each candidate, inspect source tree, entrypoints, dependencies, tests, secrets exposure, last meaningful commits, and deployment mapping.
- Identify canonical repositories and duplicate/empty experiments.
- Record the status as verified, prototype, broken, or unverified.
- Done when every selected module has an evidence-backed capability map and no production asset has been changed.

### Phase 1: Core foundation
- Select one backend and one persistent data store based on existing working infrastructure.
- Define agent, task, evidence, approval, memory, experiment, and audit-event schemas.
- Add authentication, role-based permissions, secret handling, and task-level budgets.
- Done when a task can be created, persisted, resumed, traced, and safely cancelled.

### Phase 2: Orchestration and memory
- Add a durable queue and bounded worker interface.
- Add provenance-aware memory retrieval and write policies.
- Add retry, timeout, idempotency, and human escalation behavior.
- Done when a multi-step research task survives worker restart and produces a reproducible trace.

### Phase 3: Verification and learning
- Add independent source checks, deterministic calculation tests, code tests, and output confidence labels.
- Store pre-registered predictions and immutable outcomes.
- Done when unsupported claims and failed tests cannot be marked verified.

### Phase 4: Specialist integrations
- Integrate research and business workflows first.
- Integrate financial research in read-only/paper mode with strict risk reporting.
- Add scientific literature and experiment-planning workflows.
- Done when each specialist uses the common task, memory, evidence, and verification contracts.

### Phase 5: Controlled autonomy
- Add scheduled tasks, monitoring, cost ceilings, circuit breakers, approval queues, and rollback.
- Permit only low-risk, reversible actions without approval.
- Require approval for payments, live trading, external publishing, customer messaging at scale, permission changes, and production promotion.
- Done when unattended tasks are observable, bounded, recoverable, and independently verifiable.

## Immediate deployment issue observed

The latest Vercel build for `selene-trade-intelligence` fails because its configured Root Directory is `trade-intelligence`, which does not exist in the connected repository. The `selene_omega_final_fixed` project has a READY deployment and is associated with the main Selene domain. Preserve the working project while correcting the broken project's configuration in a separate, verified change.

## Non-goals

- No claim of AGI, consciousness, guaranteed profit, or self-improvement without measured evidence.
- No unrestricted self-modifying production code.
- No live financial execution by default.
- No mass creation of new repositories or duplicate Vercel projects.
- No production database migrations or destructive changes during the initial audit.
