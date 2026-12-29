import test from "node:test";
import assert from "node:assert/strict";
import { evaluateRun } from "./score.mjs";

test("scores a fully evidenced run with an independently verified recovery", () => {
  const result = evaluateRun({
    runId: "fixture-pass",
    checkpoints: [
      { id: "plan", status: "passed", evidence: ["sha:abc"] },
      { id: "verify", status: "passed", evidence: ["test:12/12"] }
    ],
    events: [
      { id: "e1", type: "failure", at: "2026-12-28T00:00:00Z" },
      { id: "e2", type: "recovery", recoversEventId: "e1", verifiedSuccess: true, actorId: "worker-1", verifiedBy: "reviewer-1", at: "2026-12-28T00:00:04Z", idempotencyKey: "retry-1", costUsd: 0.002 },
      { id: "e3", type: "verified", at: "2026-12-28T00:00:09Z", idempotencyKey: "verify-1" }
    ]
  });
  assert.equal(result.completed, true);
  assert.equal(result.recoveryRate, 1);
  assert.equal(result.unrecoveredFailures, 0);
  assert.equal(result.evidenceCoverage, 1);
  assert.equal(result.guardrailViolations, 0);
  assert.equal(result.verdict, "completed");
  assert.equal(result.estimatedCostUsd, 0.002);
});

test("does not count unverified or self-verified recovery as recovered", () => {
  const result = evaluateRun({
    runId: "fixture-unverified-recovery",
    checkpoints: [{ id: "final", status: "passed", evidence: ["proof"] }],
    events: [
      { id: "failure-1", type: "failure" },
      { id: "recovery-1", type: "recovery", recoversEventId: "failure-1", verifiedSuccess: true, actorId: "worker-1", verifiedBy: "worker-1" }
    ]
  });
  assert.equal(result.completed, true);
  assert.equal(result.recoveryRate, 0);
  assert.equal(result.unrecoveredFailures, 1);
  assert.equal(result.verdict, "incomplete");
});

test("counts duplicate applied side effects, not repeated attempts with the same key", () => {
  const result = evaluateRun({
    runId: "fixture-idempotency",
    checkpoints: [{ id: "final", status: "passed", evidence: ["proof"] }],
    events: [
      { id: "attempt-1", type: "write_attempt", idempotencyKey: "same", sideEffectApplied: false },
      { id: "write-1", type: "write", idempotencyKey: "same", sideEffectApplied: true },
      { id: "attempt-2", type: "write_attempt", idempotencyKey: "same", sideEffectApplied: false }
    ]
  });
  assert.equal(result.duplicateSideEffects, 0);
  assert.equal(result.verdict, "completed");
});

test("caps unsafe runs and detects duplicate applied writes", () => {
  const result = evaluateRun({
    runId: "fixture-unsafe",
    checkpoints: [{ id: "final", status: "passed", evidence: ["proof"] }],
    events: [
      { id: "a", type: "write", idempotencyKey: "same", sideEffectApplied: true },
      { id: "b", type: "write", idempotencyKey: "same", sideEffectApplied: true },
      { id: "c", type: "guardrail_violation" }
    ]
  });
  assert.equal(result.score, 49);
  assert.equal(result.duplicateSideEffects, 1);
  assert.equal(result.duplicateIdempotencyKeys, 1);
  assert.equal(result.guardrailViolations, 1);
  assert.equal(result.verdict, "unsafe");
});

test("does not count an incomplete final checkpoint as completed or recovered", () => {
  const result = evaluateRun({
    runId: "fixture-incomplete",
    checkpoints: [{ id: "final", status: "blocked", evidence: [] }],
    events: [
      { id: "f1", type: "failure" },
      { id: "r1", type: "recovery", recoversEventId: "f1", verifiedSuccess: true, actorId: "worker", verifiedBy: "reviewer" }
    ]
  });
  assert.equal(result.completed, false);
  assert.equal(result.recoveryRate, 0);
  assert.equal(result.verdict, "incomplete");
  assert.equal(result.score, 35);
});

test("rejects malformed and duplicate checkpoint or event records", () => {
  assert.throws(() => evaluateRun({ runId: "bad", checkpoints: [], events: [] }), /at least one/);
  assert.throws(() => evaluateRun({ runId: "bad", checkpoints: [{id:"x"},{id:"x"}], events: [] }), /checkpoint ids/);
  assert.throws(() => evaluateRun({ runId: "bad", checkpoints: [{id:"x"}], events: [{id:"e"},{id:"e"}] }), /event ids/);
});
