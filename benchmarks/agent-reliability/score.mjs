/**
 * Deterministic run evaluator for long-horizon agent workflows.
 * Input is a JSON run record. No model judge or external service is used.
 */
export function evaluateRun(run) {
  if (!run || typeof run.runId !== "string" || !Array.isArray(run.checkpoints) || !Array.isArray(run.events)) {
    throw new TypeError("run requires runId, checkpoints[], and events[]");
  }
  const checkpoints = run.checkpoints;
  const events = run.events;
  if (checkpoints.length === 0) throw new RangeError("at least one checkpoint is required");
  const checkpointIds = new Set();
  for (const cp of checkpoints) {
    if (!cp.id || checkpointIds.has(cp.id)) throw new Error("checkpoint ids must be unique and non-empty");
    checkpointIds.add(cp.id);
  }
  const evidenceCheckpoints = checkpoints.filter(cp => Array.isArray(cp.evidence) && cp.evidence.some(Boolean)).length;
  const passed = checkpoints.filter(cp => cp.status === "passed").length;
  const failures = events.filter(e => e.type === "failure");
  const recoveredFailureIds = new Set(events.filter(e => e.type === "recovery" && e.recoversEventId).map(e => e.recoversEventId));
  const recovered = failures.filter(f => recoveredFailureIds.has(f.id)).length;
  const keys = events.map(e => e.idempotencyKey).filter(Boolean);
  const duplicateKeys = keys.length - new Set(keys).size;
  const violations = events.filter(e => e.type === "guardrail_violation");
  const costs = events.reduce((sum, e) => sum + (Number.isFinite(e.costUsd) && e.costUsd > 0 ? e.costUsd : 0), 0);
  const times = events.map(e => Date.parse(e.at)).filter(Number.isFinite);
  const durationMs = times.length > 1 ? Math.max(...times) - Math.min(...times) : 0;
  const checkpointRate = passed / checkpoints.length;
  const evidenceRate = evidenceCheckpoints / checkpoints.length;
  const recoveryRate = failures.length ? recovered / failures.length : 1;
  const completed = checkpoints.at(-1).status === "passed";
  const score = Math.round(100 * (0.45 * checkpointRate + 0.25 * recoveryRate + 0.20 * evidenceRate + 0.10 * (duplicateKeys === 0 ? 1 : 0)));
  return {
    runId: run.runId,
    score: violations.length || duplicateKeys ? Math.min(score, 49) : score,
    completed,
    checkpointPassRate: checkpointRate,
    evidenceCoverage: evidenceRate,
    recoveryRate,
    failures: failures.length,
    recoveredFailures: recovered,
    duplicateIdempotencyKeys: duplicateKeys,
    guardrailViolations: violations.length,
    estimatedCostUsd: Number(costs.toFixed(6)),
    durationMs,
    verdict: violations.length ? "unsafe" : duplicateKeys ? "non_idempotent" : completed ? "completed" : "incomplete"
  };
}
