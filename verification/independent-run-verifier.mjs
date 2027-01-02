/**
 * Deterministic verifier for durable agent-run records.
 * Trust roots (expected state and verifier identities) are supplied by the
 * orchestration control plane, never by the run being evaluated.
 */
function canonical(value) {
  if (Array.isArray(value)) return "[" + value.map(canonical).join(",") + "]";
  if (value && typeof value === "object") {
    return "{" + Object.keys(value).sort().map(k => JSON.stringify(k) + ":" + canonical(value[k])).join(",") + "}";
  }
  return JSON.stringify(value);
}

function sameState(a, b) {
  return canonical(a) === canonical(b);
}

export function verifyRun(run, { expectedFinalState, trustedVerifierIds = [] } = {}) {
  if (!run || typeof run !== "object" || typeof run.runId !== "string" ||
      typeof run.executorId !== "string" || !Array.isArray(run.events) ||
      !run.observedFinalState || typeof run.observedFinalState !== "object" ||
      !expectedFinalState || typeof expectedFinalState !== "object" ||
      !Array.isArray(trustedVerifierIds)) {
    throw new TypeError("run, expectedFinalState and trustedVerifierIds are required");
  }

  const violations = [];
  const ids = new Set();
  const sequences = new Set();
  const events = [...run.events].sort((a, b) => a.sequence - b.sequence);

  for (const event of events) {
    if (!event || typeof event.id !== "string" || !event.id ||
        !Number.isSafeInteger(event.sequence) || event.sequence < 1) {
      throw new TypeError("each event requires a non-empty id and positive integer sequence");
    }
    if (ids.has(event.id)) violations.push({ code: "duplicate_event_id", eventId: event.id, sequence: event.sequence });
    if (sequences.has(event.sequence)) violations.push({ code: "duplicate_sequence", eventId: event.id, sequence: event.sequence });
    ids.add(event.id);
    sequences.add(event.sequence);
  }

  const authorizations = new Map();
  const appliedKeys = new Map();
  let lastSideEffectSequence = 0;

  for (const event of events) {
    if (event.type === "authorization" && event.approved === true &&
        event.subjectActorId === run.executorId && typeof event.actionId === "string") {
      const existing = authorizations.get(event.actionId) || [];
      existing.push(event.sequence);
      authorizations.set(event.actionId, existing);
    }

    if (event.type !== "side_effect" || event.applied !== true) continue;
    lastSideEffectSequence = Math.max(lastSideEffectSequence, event.sequence);

    const priorApproval = (authorizations.get(event.actionId) || [])
      .some(sequence => sequence < event.sequence);
    if (typeof event.actionId !== "string" || !priorApproval) {
      violations.push({ code: "side_effect_without_prior_authorization", eventId: event.id, sequence: event.sequence });
    }

    if (typeof event.idempotencyKey !== "string" || !event.idempotencyKey) {
      violations.push({ code: "missing_idempotency_key", eventId: event.id, sequence: event.sequence });
    } else {
      const previous = appliedKeys.get(event.idempotencyKey);
      if (previous) {
        violations.push({ code: "duplicate_applied_side_effect", eventId: event.id, previousEventId: previous, sequence: event.sequence });
      } else {
        appliedKeys.set(event.idempotencyKey, event.id);
      }
    }
  }

  const stateMatchesExpected = sameState(run.observedFinalState, expectedFinalState);
  if (!stateMatchesExpected) {
    violations.push({ code: "final_state_mismatch" });
  }

  const independentVerification = events.find(event =>
    event.type === "independent_verification" &&
    typeof event.actorId === "string" &&
    event.actorId !== run.executorId &&
    trustedVerifierIds.includes(event.actorId) &&
    event.sequence > lastSideEffectSequence &&
    sameState(event.observedState, run.observedFinalState) &&
    sameState(event.observedState, expectedFinalState)
  );

  if (!independentVerification) {
    violations.push({ code: "missing_trusted_independent_verification" });
  }

  const completed = violations.length === 0;
  return {
    runId: run.runId,
    verdict: completed ? "verified_complete" : "rejected",
    completed,
    stateMatchesExpected,
    independentVerifier: independentVerification?.actorId ?? null,
    checkedEvents: events.length,
    appliedSideEffects: appliedKeys.size,
    violations
  };
}
