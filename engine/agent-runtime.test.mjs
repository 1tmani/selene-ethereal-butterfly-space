import test from "node:test";
import assert from "node:assert/strict";
import {
  createAgentTask, transitionAgentTask, createEvidence, createApproval,
  authorizeAgentAction, attachEvidence,
} from "./agent-runtime.mjs";

const now = "2026-12-27T10:00:00.000Z";
const taskInput = {
  id: "task-1", title: "Research agent reliability",
  objective: "Compare published benchmark evidence and record sources.",
  actionClass: "read_only", risk: "low",
};

test("creates a queued task with a stable timestamp and zero attempts", () => {
  const task = createAgentTask(taskInput, now);
  assert.equal(task.status, "queued");
  assert.equal(task.attempt, 0);
  assert.equal(task.createdAt, now);
});

test("rejects malformed task input and unsupported action classes", () => {
  assert.throws(() => createAgentTask({ ...taskInput, id: "" }, now), /id is required/);
  assert.throws(() => createAgentTask({ ...taskInput, actionClass: "anything_goes" }, now), /unsupported actionClass/);
});

test("task lifecycle increments attempts and requires verification to succeed", () => {
  const queued = createAgentTask(taskInput, now);
  const running = transitionAgentTask(queued, "running", { id: "worker-1", type: "agent" }, now);
  assert.equal(running.attempt, 1);
  assert.throws(() => transitionAgentTask(running, "succeeded", { id: "worker-1", type: "agent" }, now), /verified=true/);
  assert.throws(() => transitionAgentTask(running, "succeeded", { id: "worker-1", type: "agent" }, now, {
    verified: true, verifiedBy: "reviewer-1",
  }), /attached evidence/);
  assert.throws(() => transitionAgentTask(running, "succeeded", { id: "worker-1", type: "agent" }, now, {
    verified: true, verifiedBy: "worker-1",
  }), /independent verification/);
  const evidence = createEvidence({
    id: "ev-success", taskId: "task-1", evidenceType: "test_result",
    source: "CI run 123", claim: "All acceptance tests passed", confidence: 1,
  }, now);
  const evidenced = attachEvidence(running, evidence);
  const done = transitionAgentTask(evidenced, "succeeded", { id: "worker-1", type: "agent" }, now, {
    verified: true, verifiedBy: "independent-reviewer", result: { summary: "Evidence reviewed" },
  });
  assert.equal(done.status, "succeeded");
  assert.equal(done.result.summary, "Evidence reviewed");
});

test("rejects invalid transitions and requires explicit error detail", () => {
  const queued = createAgentTask(taskInput, now);
  assert.throws(() => transitionAgentTask(queued, "succeeded", { id: "agent", type: "agent" }, now), /invalid task transition/);
  const running = transitionAgentTask(queued, "running", { id: "agent", type: "agent" }, now);
  assert.throws(() => transitionAgentTask(running, "failed", { id: "agent", type: "agent" }, now), /error is required/);
});

test("evidence requires a source, supported type and bounded confidence", () => {
  const evidence = createEvidence({
    id: "ev-1", taskId: "task-1", evidenceType: "source",
    source: "https://example.org/paper", claim: "The paper reports a benchmark result.",
    confidence: 0.8, verified: true, verifier: "reviewer-1",
  }, now);
  assert.equal(evidence.verified, true);
  assert.equal(evidence.confidence, 0.8);
  assert.throws(() => createEvidence({
    id: "ev-2", taskId: "task-1", evidenceType: "source",
    source: "", claim: "Missing source", confidence: 1,
  }, now), /source is required/);
  assert.throws(() => createEvidence({
    id: "ev-3", taskId: "task-1", evidenceType: "source",
    source: "source", claim: "Bad confidence", confidence: 1.1,
  }, now), /between 0 and 1/);
});

test("evidence can only be attached to its running task and duplicate IDs are idempotent", () => {
  const queued = createAgentTask(taskInput, now);
  const evidence = createEvidence({
    id: "ev-1", taskId: "task-1", evidenceType: "source",
    source: "https://example.org", claim: "A claim", confidence: 0.5,
  }, now);
  assert.throws(() => attachEvidence(queued, evidence), /running task/);
  const running = transitionAgentTask(queued, "running", { id: "worker-1", type: "agent" }, now);
  const attached = attachEvidence(running, evidence);
  assert.deepEqual(attached.evidenceIds, ["ev-1"]);
  assert.equal(attachEvidence(attached, evidence), attached);
});

test("high-impact actions require a scoped, independent, unexpired approval", () => {
  const task = transitionAgentTask(
    createAgentTask({ ...taskInput, actionClass: "production_deploy", risk: "critical" }, now),
    "running", { id: "worker-1", type: "agent" }, now,
  );
  assert.equal(authorizeAgentAction(task, null, { id: "worker-1", type: "agent" }, now).reason, "approval_missing");
  const approval = createApproval({
    id: "approval-1", taskId: task.id, actionClass: "production_deploy",
    requestedBy: "worker-1", approvedBy: "owner-1", approvedByType: "human", status: "approved",
    expiresAt: "2026-12-27T11:00:00.000Z",
  }, now);
  const decision = authorizeAgentAction(task, approval, { id: "worker-1", type: "agent" }, now);
  assert.equal(decision.allowed, true);
  assert.equal(decision.reason, "approved_once");
  assert.equal(decision.approval.consumedAt, now);
  assert.equal(authorizeAgentAction(task, decision.approval, { id: "worker-1", type: "agent" }, now).reason, "approval_already_consumed");
});

test("approval cannot authorize a different task or action", () => {
  const task = transitionAgentTask(
    createAgentTask({ ...taskInput, actionClass: "payment", risk: "critical" }, now),
    "running", { id: "worker-1", type: "agent" }, now,
  );
  const approval = createApproval({
    id: "approval-2", taskId: "another-task", actionClass: "payment",
    requestedBy: "worker-1", approvedBy: "owner-1", approvedByType: "human", status: "approved",
    expiresAt: "2026-12-27T11:00:00.000Z",
  }, now);
  assert.equal(authorizeAgentAction(task, approval, { id: "worker-1", type: "agent" }, now).reason, "approval_scope_mismatch");
});

test("self-approval and approval by the acting agent are rejected", () => {
  const task = transitionAgentTask(
    createAgentTask({ ...taskInput, actionClass: "live_trade", risk: "critical" }, now),
    "running", { id: "agent-1", type: "agent" }, now,
  );
  const selfApproval = createApproval({
    id: "approval-3", taskId: task.id, actionClass: "live_trade",
    requestedBy: "agent-1", approvedBy: "agent-1", approvedByType: "human", status: "approved",
    expiresAt: "2026-12-27T11:00:00.000Z",
  }, now);
  assert.equal(authorizeAgentAction(task, selfApproval, { id: "agent-1", type: "agent" }, now).reason, "independent_human_approval_required");
});

test("expired approvals are rejected", () => {
  const task = transitionAgentTask(
    createAgentTask({ ...taskInput, actionClass: "external_publish", risk: "high" }, now),
    "running", { id: "worker-1", type: "agent" }, now,
  );
  const approval = createApproval({
    id: "approval-4", taskId: task.id, actionClass: "external_publish",
    requestedBy: "worker-1", approvedBy: "owner-1", approvedByType: "human", status: "approved",
    expiresAt: "2026-12-27T10:30:00.000Z",
  }, now);
  assert.equal(authorizeAgentAction(task, approval, { id: "worker-1", type: "agent" }, "2026-12-27T10:30:00.000Z").reason, "approval_expired");
});
