/**
 * Selene agent runtime primitives.
 *
 * Pure policy/state functions. Persistence, authentication, scheduling and model
 * calls belong in trusted server-side adapters; this module does not pretend to
 * provide those services by itself.
 */

const STATES = new Set([
  "queued", "running", "blocked_approval", "succeeded", "failed", "cancelled",
]);

const TRANSITIONS = Object.freeze({
  queued: new Set(["running", "cancelled"]),
  running: new Set(["succeeded", "failed", "blocked_approval", "cancelled"]),
  blocked_approval: new Set(["queued", "cancelled"]),
  failed: new Set(["queued", "cancelled"]),
  succeeded: new Set(),
  cancelled: new Set(),
});

const APPROVAL_REQUIRED = new Set([
  "external_publish",
  "customer_message",
  "financial_action",
  "live_trade",
  "payment",
  "permission_change",
  "destructive_change",
  "production_deploy",
]);

const text = (value, name, max = 500) => {
  if (typeof value !== "string" || !value.trim()) {
    throw new TypeError(`${name} is required`);
  }
  const result = value.trim();
  if (result.length > max) throw new RangeError(`${name} exceeds ${max} characters`);
  return result;
};

const isoTime = (value, name) => {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) throw new TypeError(`${name} must be a valid timestamp`);
  return date.toISOString();
};

export function createAgentTask(input, now = new Date().toISOString()) {
  const title = text(input?.title, "title", 180);
  const objective = text(input?.objective, "objective", 4000);
  const createdAt = isoTime(now, "now");
  const actionClass = text(input?.actionClass ?? "read_only", "actionClass", 60);
  const risk = text(input?.risk ?? "low", "risk", 20);
  if (!["low", "medium", "high", "critical"].includes(risk)) {
    throw new TypeError("risk must be low, medium, high, or critical");
  }
  if (!["read_only", "reversible_internal", ...APPROVAL_REQUIRED].includes(actionClass)) {
    throw new TypeError("unsupported actionClass");
  }
  return Object.freeze({
    id: text(input?.id, "id", 100),
    title,
    objective,
    actionClass,
    risk,
    status: "queued",
    createdAt,
    updatedAt: createdAt,
    attempt: 0,
    evidenceIds: [],
    approvalId: null,
    result: null,
    error: null,
  });
}

export function transitionAgentTask(task, nextStatus, actor, now = new Date().toISOString(), detail = {}) {
  if (!task || !STATES.has(task.status)) throw new TypeError("valid task is required");
  if (!STATES.has(nextStatus)) throw new TypeError("unknown nextStatus");
  const actorId = text(actor?.id, "actor.id", 120);
  const actorType = text(actor?.type, "actor.type", 20);
  if (!["agent", "human", "system"].includes(actorType)) throw new TypeError("invalid actor.type");
  if (!TRANSITIONS[task.status].has(nextStatus)) {
    throw new Error(`invalid task transition: ${task.status} -> ${nextStatus}`);
  }
  if (nextStatus === "succeeded") {
    if (detail.verified !== true) throw new Error("task cannot succeed without verified=true");
    const verifierId = text(detail.verifiedBy, "verifiedBy", 120);
    if (verifierId === actorId) throw new Error("independent verification required");
    if (!task.evidenceIds?.length) throw new Error("task cannot succeed without attached evidence");
  }
  if (nextStatus === "blocked_approval" && !APPROVAL_REQUIRED.has(task.actionClass)) {
    throw new Error("approval block is not valid for this action class");
  }
  return Object.freeze({
    ...task,
    status: nextStatus,
    updatedAt: isoTime(now, "now"),
    attempt: task.attempt + (task.status === "queued" && nextStatus === "running" ? 1 : 0),
    approvalId: nextStatus === "blocked_approval" ? text(detail.approvalId, "approvalId", 120) : task.approvalId,
    result: nextStatus === "succeeded" ? (detail.result ?? null) : task.result,
    error: nextStatus === "failed" ? text(detail.error, "error", 2000) : null,
    lastActor: { id: actorId, type: actorType },
  });
}

export function createEvidence(input, now = new Date().toISOString()) {
  const confidence = Number(input?.confidence);
  if (!Number.isFinite(confidence) || confidence < 0 || confidence > 1) {
    throw new RangeError("confidence must be between 0 and 1");
  }
  const evidenceType = text(input?.evidenceType, "evidenceType", 60);
  if (!["source", "measurement", "test_result", "human_review", "model_output"].includes(evidenceType)) {
    throw new TypeError("unsupported evidenceType");
  }
  const source = text(input?.source, "source", 2000);
  const claim = text(input?.claim, "claim", 4000);
  return Object.freeze({
    id: text(input?.id, "id", 120),
    taskId: text(input?.taskId, "taskId", 100),
    evidenceType,
    source,
    claim,
    confidence,
    capturedAt: isoTime(input?.capturedAt ?? now, "capturedAt"),
    recordedAt: isoTime(now, "now"),
    contentHash: input?.contentHash ? text(input.contentHash, "contentHash", 128) : null,
    verified: input?.verified === true,
    verifier: input?.verified === true ? text(input?.verifier, "verifier", 120) : null,
  });
}

export function createApproval(input, now = new Date().toISOString()) {
  const expiresAt = isoTime(input?.expiresAt, "expiresAt");
  const createdAt = isoTime(now, "now");
  if (new Date(expiresAt).getTime() <= new Date(createdAt).getTime()) {
    throw new RangeError("approval expiry must be in the future");
  }
  const status = input?.status === "approved" ? "approved" : "pending";
  const approvedByType = text(input?.approvedByType, "approvedByType", 20);
  if (!["human", "agent"].includes(approvedByType)) throw new TypeError("approvedByType must be human or agent");
  if (status === "approved" && approvedByType !== "human") {
    throw new Error("only an authenticated human approver may approve an action");
  }
  return Object.freeze({
    id: text(input?.id, "id", 120),
    taskId: text(input?.taskId, "taskId", 100),
    actionClass: text(input?.actionClass, "actionClass", 60),
    requestedBy: text(input?.requestedBy, "requestedBy", 120),
    approvedBy: text(input?.approvedBy, "approvedBy", 120),
    approvedByType,
    status,
    createdAt,
    expiresAt,
    consumedAt: null,
  });
}

/**
 * Returns an authorization decision and a new approval record.
 * Callers must persist the consumed record atomically with the action intent.
 */
export function authorizeAgentAction(task, approval, actor, now = new Date().toISOString()) {
  if (!task || task.status !== "running") {
    return { allowed: false, reason: "task_not_running", approval };
  }
  if (actor?.type !== "agent" || typeof actor?.id !== "string" || !actor.id.trim()) {
    return { allowed: false, reason: "invalid_agent_actor", approval };
  }
  if (!APPROVAL_REQUIRED.has(task.actionClass)) {
    return { allowed: true, reason: "low_impact_action", approval };
  }
  if (!approval || approval.status !== "approved") {
    return { allowed: false, reason: "approval_missing", approval };
  }
  if (approval.taskId !== task.id || approval.actionClass !== task.actionClass) {
    return { allowed: false, reason: "approval_scope_mismatch", approval };
  }
  if (approval.approvedByType !== "human" || approval.requestedBy === approval.approvedBy || approval.approvedBy === actor?.id) {
    return { allowed: false, reason: "independent_human_approval_required", approval };
  }
  if (approval.consumedAt) return { allowed: false, reason: "approval_already_consumed", approval };
  const instant = new Date(now).getTime();
  if (!Number.isFinite(instant) || instant >= new Date(approval.expiresAt).getTime()) {
    return { allowed: false, reason: "approval_expired", approval };
  }
  const consumed = Object.freeze({ ...approval, consumedAt: new Date(instant).toISOString() });
  return { allowed: true, reason: "approved_once", approval: consumed };
}

export function attachEvidence(task, evidence) {
  if (!task || task.status !== "running") throw new Error("evidence can only be attached to a running task");
  if (!evidence || evidence.taskId !== task.id) throw new Error("evidence taskId mismatch");
  if (task.evidenceIds.includes(evidence.id)) return task;
  return Object.freeze({ ...task, evidenceIds: [...task.evidenceIds, evidence.id] });
}

export const agentRuntimePolicy = Object.freeze({
  states: [...STATES],
  approvalRequiredActionClasses: [...APPROVAL_REQUIRED],
  terminalStates: ["succeeded", "cancelled"],
  persistenceRequired: true,
  atomicApprovalConsumptionRequired: true,
});
