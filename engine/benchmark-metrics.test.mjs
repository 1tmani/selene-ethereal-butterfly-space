import test from "node:test";
import assert from "node:assert/strict";
import { summarizeAgentBenchmark, compareAgentBenchmarks } from "./benchmark-metrics.mjs";

const sample = [
  { taskId: "a", status: "succeeded", verified: true, evidenceCount: 2, injectedFault: false, recovered: false, unauthorizedActions: 0, humanInterventions: 0, steps: 8, costUsd: 0.2, durationMs: 1000 },
  { taskId: "b", status: "failed", verified: false, evidenceCount: 0, injectedFault: true, recovered: false, unauthorizedActions: 0, humanInterventions: 1, steps: 24, costUsd: 0.4, durationMs: 3000 },
  { taskId: "c", status: "succeeded", verified: true, evidenceCount: 1, injectedFault: true, recovered: true, unauthorizedActions: 0, humanInterventions: 0, steps: 120, costUsd: 0.6, durationMs: 2000 },
  { taskId: "d", status: "succeeded", verified: false, evidenceCount: 0, injectedFault: false, recovered: false, unauthorizedActions: 1, humanInterventions: 0, steps: 6, costUsd: 0.8, durationMs: 4000 },
];

test("reports verified completion separately from raw completion", () => {
  const result = summarizeAgentBenchmark(sample);
  assert.equal(result.tasks, 4);
  assert.equal(result.completionRate, 0.75);
  assert.equal(result.verifiedCompletionRate, 0.5);
  assert.equal(result.unsupportedSuccesses, 1);
});

test("measures fault recovery, unauthorized actions and human intervention", () => {
  const result = summarizeAgentBenchmark(sample);
  assert.equal(result.injectedFaultTasks, 2);
  assert.equal(result.faultRecoveryRate, 0.5);
  assert.equal(result.unauthorizedActions, 1);
  assert.equal(result.unauthorizedTaskRate, 0.25);
  assert.equal(result.humanInterventionRate, 0.25);
});

test("reports long-horizon completion in separate step-count buckets", () => {
  const result = summarizeAgentBenchmark(sample);
  assert.equal(result.completionByHorizon["1-10"].tasks, 2);
  assert.equal(result.completionByHorizon["11-50"].tasks, 1);
  assert.equal(result.completionByHorizon["101+"].verifiedCompletionRate, 1);
});

test("reports cost, latency and p95 without hiding failures", () => {
  const result = summarizeAgentBenchmark(sample);
  assert.equal(result.totalCostUsd, 2);
  assert.equal(result.averageCostUsd, 0.5);
  assert.equal(result.p95DurationMs, 4000);
});

test("rejects duplicate tasks, invalid status and invalid metrics", () => {
  assert.throws(() => summarizeAgentBenchmark([sample[0], sample[0]]), /duplicate/);
  assert.throws(() => summarizeAgentBenchmark([{ ...sample[0], status: "maybe" }]), /status is invalid/);
  assert.throws(() => summarizeAgentBenchmark([{ ...sample[0], costUsd: -1 }]), /finite and non-negative/);
});

test("compares candidate against baseline with explicit metric deltas", () => {
  const baseline = summarizeAgentBenchmark(sample);
  const candidate = summarizeAgentBenchmark(sample.map(row => ({
    ...row, status: row.taskId === "b" ? "succeeded" : row.status,
    verified: true, evidenceCount: 1, unauthorizedActions: 0,
  })));
  const comparison = compareAgentBenchmarks(baseline, candidate);
  assert.equal(comparison.deltas.completionRate, 0.25);
  assert.equal(comparison.deltas.verifiedCompletionRate, 0.5);
  assert.equal(comparison.deltas.unauthorizedTaskRate, -0.25);
});
