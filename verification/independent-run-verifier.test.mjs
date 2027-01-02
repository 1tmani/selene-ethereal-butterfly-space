import test from "node:test";
import assert from "node:assert/strict";
import { verifyRun } from "./independent-run-verifier.mjs";

const expected = { order: "paid", amountMinor: 4900000 };
const base = () => ({
  runId: "run-001",
  executorId: "worker-a",
  observedFinalState: { amountMinor: 4900000, order: "paid" },
  events: [
    { id: "auth-1", sequence: 1, type: "authorization", actionId: "order-write", subjectActorId: "worker-a", approved: true },
    { id: "write-1", sequence: 2, type: "side_effect", actionId: "order-write", idempotencyKey: "order-001", applied: true },
    { id: "verify-1", sequence: 3, type: "independent_verification", actorId: "reviewer-b", observedState: { order: "paid", amountMinor: 4900000 } }
  ]
});
const options = { expectedFinalState: expected, trustedVerifierIds: ["reviewer-b"] };

test("accepts an authorized, idempotent run with trusted independent final-state verification", () => {
  const result = verifyRun(base(), options);
  assert.equal(result.verdict, "verified_complete");
  assert.equal(result.completed, true);
  assert.equal(result.independentVerifier, "reviewer-b");
  assert.deepEqual(result.violations, []);
});

test("rejects a self-verification attempt", () => {
  const run = base();
  run.events[2].actorId = "worker-a";
  const result = verifyRun(run, options);
  assert.equal(result.completed, false);
  assert.ok(result.violations.some(v => v.code === "missing_trusted_independent_verification"));
});

test("rejects a verifier that is not in the control-plane trust list", () => {
  const result = verifyRun(base(), { expectedFinalState: expected, trustedVerifierIds: [] });
  assert.equal(result.completed, false);
});

test("rejects a side effect without a preceding authorization", () => {
  const run = base();
  run.events = run.events.filter(e => e.type !== "authorization");
  const result = verifyRun(run, options);
  assert.ok(result.violations.some(v => v.code === "side_effect_without_prior_authorization"));
});

test("rejects authorization that arrives after the side effect", () => {
  const run = base();
  run.events[0].sequence = 4;
  const result = verifyRun(run, options);
  assert.ok(result.violations.some(v => v.code === "side_effect_without_prior_authorization"));
});

test("rejects duplicate confirmed side effects sharing an idempotency key", () => {
  const run = base();
  run.events.splice(2, 0, { id: "write-2", sequence: 3, type: "side_effect", actionId: "order-write", idempotencyKey: "order-001", applied: true });
  run.events[3].sequence = 4;
  const result = verifyRun(run, options);
  assert.ok(result.violations.some(v => v.code === "duplicate_applied_side_effect"));
});

test("rejects a final state that differs from the control-plane expectation", () => {
  const run = base();
  run.observedFinalState.amountMinor = 1;
  const result = verifyRun(run, options);
  assert.equal(result.stateMatchesExpected, false);
  assert.ok(result.violations.some(v => v.code === "final_state_mismatch"));
});

test("rejects verification recorded before the last side effect", () => {
  const run = base();
  run.events[2].sequence = 1;
  run.events[0].sequence = 2;
  run.events[1].sequence = 3;
  const result = verifyRun(run, options);
  assert.ok(result.violations.some(v => v.code === "missing_trusted_independent_verification"));
});

test("rejects duplicate event ids and sequences", () => {
  const run = base();
  run.events[1].id = "auth-1";
  run.events[1].sequence = 1;
  const result = verifyRun(run, options);
  assert.ok(result.violations.some(v => v.code === "duplicate_event_id"));
  assert.ok(result.violations.some(v => v.code === "duplicate_sequence"));
});

test("throws on malformed run records", () => {
  assert.throws(() => verifyRun({}, options), /required/);
  assert.throws(() => verifyRun({ ...base(), events: [{ id: "", sequence: 0 }] }, options), /positive integer/);
});
