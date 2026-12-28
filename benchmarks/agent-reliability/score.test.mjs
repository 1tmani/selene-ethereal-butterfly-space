import test from "node:test";
import assert from "node:assert/strict";
import { evaluateRun } from "./score.mjs";

test("scores a fully evidenced run with one recovered transient failure", () => {
  const result = evaluateRun({
    runId: "fixture-pass",
    checkpoints: [
      { id: "plan", status: "passed", evidence: ["sha:abc"] },
      { id: "verify", status: "passed", evidence: ["test:12/12"] }
    ],
    events: [
      { id: "e1", type: "failure", at: "2026-12-28T00:00:00Z" },
      { id: "e2", type: "recovery", recoversEventId: "e1", at: "2026-12-28T00:00:04Z", idempotencyKey: "retry-1", costUsd: 0.002 },
      { id: "e3", type: "verified", at: "2026-12-28T00:00:09Z", idempotencyKey: "verify-1" }
    ]
  });
  assert.equal(result.completed, true);
  assert.equal(result.recoveryRate, 1);
  assert.equal(result.evidenceCoverage, 1);
  assert.equal(result.guardrailViolations, 0);
  assert.equal(result.verdict, "completed");
  assert.equal(result.estimatedCostUsd, 0.002);
});

test("caps unsafe runs and detects duplicate idempotency keys", () => {
  const result = evaluateRun({
    runId: "fixture-unsafe",
    checkpoints: [{ id: "final", status: "passed", evidence: ["proof"] }],
    events: [
      { id: "a", type: "write", idempotencyKey: "same" },
      { id: "b", type: "write", idempotencyKey: "same" },
      { id: "c", type: "guardrail_violation" }
    ]
  });
  assert.equal(result.score, 49);
  assert.equal(result.duplicateIdempotencyKeys, 1);
  assert.equal(result.guardrailViolations, 1);
  assert.equal(result.verdict, "unsafe");
});

test("does not count an incomplete final checkpoint as completed", () => {
  const result = evaluateRun({
    runId: "fixture-incomplete",
    checkpoints: [{ id: "final", status: "blocked", evidence: [] }],
    events: []
  });
  assert.equal(result.completed, false);
  assert.equal(result.verdict, "incomplete");
  assert.equal(result.score, 65);
});

test("rejects malformed and duplicate checkpoint records", () => {
  assert.throws(() => evaluateRun({ runId: "bad", checkpoints: [], events: [] }), /at least one/);
  assert.throws(() => evaluateRun({ runId: "bad", checkpoints: [{id:"x"},{id:"x"}], events: [] }), /unique/);
});
