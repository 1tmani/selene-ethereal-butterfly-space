/**
 * Provider-neutral multi-model routing policy.
 *
 * This module plans work only. It never calls providers or spends money.
 * Trusted adapters must enforce credentials, budgets, timeouts and persistence.
 */

const ROUTES = Object.freeze({
  research: ["web_research", "long_context"],
  coding: ["code", "tool_use"],
  review: ["reasoning", "code_review"],
  vision: ["vision"],
  synthesis: ["reasoning", "long_context"],
  extraction: ["structured_output"],
});

const normalize = (value, label) => {
  if (typeof value !== "string" || !value.trim()) throw new TypeError(label + " is required");
  return value.trim();
};

export function validateProvider(provider) {
  const id = normalize(provider?.id, "provider.id");
  const kind = normalize(provider?.kind, "provider.kind");
  if (!["mcp_agent", "api_model"].includes(kind)) throw new TypeError("unsupported provider kind");
  const capabilities = [...new Set(provider?.capabilities ?? [])];
  if (!capabilities.length || capabilities.some(x => typeof x !== "string" || !x.trim())) {
    throw new TypeError("provider capabilities are required");
  }
  const connected = provider?.connected === true;
  const enabled = provider?.enabled !== false;
  const maxParallel = provider?.maxParallel ?? 1;
  if (!Number.isInteger(maxParallel) || maxParallel < 1 || maxParallel > 32) {
    throw new RangeError("maxParallel must be an integer from 1 to 32");
  }
  const costPer1kTokensUsd = provider?.costPer1kTokensUsd ?? null;
  if (costPer1kTokensUsd !== null &&
      (typeof costPer1kTokensUsd !== "number" || !Number.isFinite(costPer1kTokensUsd) || costPer1kTokensUsd < 0)) {
    throw new RangeError("costPer1kTokensUsd must be null or a non-negative number");
  }
  return Object.freeze({
    id, kind, capabilities, connected, enabled, maxParallel,
    costPer1kTokensUsd,
    supportsBlindRounds: provider?.supportsBlindRounds === true,
    supportsTools: provider?.supportsTools === true,
  });
}

export function planModelAssignments(input) {
  const taskId = normalize(input?.task?.id, "task.id");
  const taskType = normalize(input?.task?.type, "task.type");
  const objective = normalize(input?.task?.objective, "task.objective");
  const required = [...new Set(input?.task?.requiredCapabilities ?? ROUTES[taskType] ?? [])];
  if (!required.length) throw new TypeError("task requiredCapabilities must not be empty");

  const providers = (input?.providers ?? []).map(validateProvider);
  const maxAssignments = input?.maxAssignments ?? 3;
  if (!Number.isInteger(maxAssignments) || maxAssignments < 1 || maxAssignments > 8) {
    throw new RangeError("maxAssignments must be an integer from 1 to 8");
  }
  const estimatedTokens = input?.estimatedTokens ?? 4000;
  if (!Number.isInteger(estimatedTokens) || estimatedTokens < 1 || estimatedTokens > 2_000_000) {
    throw new RangeError("estimatedTokens must be between 1 and 2000000");
  }
  const budgetRemainingUsd = input?.budgetRemainingUsd ?? 0;
  if (typeof budgetRemainingUsd !== "number" || !Number.isFinite(budgetRemainingUsd) || budgetRemainingUsd < 0) {
    throw new RangeError("budgetRemainingUsd must be non-negative");
  }

  const candidates = providers.filter(p =>
    p.enabled && p.connected && required.every(cap => p.capabilities.includes(cap))
  );
  const blocked = providers.filter(p => !p.connected || !p.enabled).map(p => ({
    providerId: p.id,
    reason: !p.enabled ? "provider_disabled" : "provider_not_connected",
  }));

  const costEstimate = provider => provider.costPer1kTokensUsd === null
    ? null : (estimatedTokens / 1000) * provider.costPer1kTokensUsd;

  const eligible = candidates.map(provider => ({
    provider,
    estimatedCostUsd: costEstimate(provider),
  })).filter(row => row.estimatedCostUsd === null || row.estimatedCostUsd <= budgetRemainingUsd)
    .sort((a, b) => {
      if (a.estimatedCostUsd === null && b.estimatedCostUsd !== null) return 1;
      if (b.estimatedCostUsd === null && a.estimatedCostUsd !== null) return -1;
      return (a.estimatedCostUsd ?? 0) - (b.estimatedCostUsd ?? 0) ||
        a.provider.id.localeCompare(b.provider.id);
    });

  const selected = eligible.slice(0, maxAssignments);
  const assignments = selected.map((row, index) => Object.freeze({
    taskId,
    assignmentId: taskId + ":" + row.provider.id,
    providerId: row.provider.id,
    providerKind: row.provider.kind,
    objective,
    requiredCapabilities: required,
    estimatedTokens,
    estimatedCostUsd: row.estimatedCostUsd,
    blind: input?.blind === true && row.provider.supportsBlindRounds,
    parallelGroup: input?.parallelGroup ?? taskId,
    sequence: index + 1,
    requiresIndependentReview: input?.requiresIndependentReview !== false,
  }));

  const knownCosts = selected.map(x => x.estimatedCostUsd).filter(x => x !== null);
  const estimatedKnownCostUsd = Number(knownCosts.reduce((a, b) => a + b, 0).toFixed(8));
  return Object.freeze({
    taskId,
    taskType,
    requiredCapabilities: required,
    assignments,
    blockedProviders: blocked,
    skippedForBudget: candidates.filter(p =>
      !eligible.some(row => row.provider.id === p.id)
    ).map(p => p.id),
    status: assignments.length ? "planned" : "blocked",
    reason: assignments.length ? null :
      candidates.length ? "budget_or_cost_metadata_blocked" : "no_connected_provider_matches_capabilities",
    estimatedKnownCostUsd,
    budgetRemainingUsd,
    parallel: assignments.length > 1,
    policy: Object.freeze({
      callsExecuted: false,
      credentialsRead: false,
      spendAuthorized: false,
      userApprovalRequiredForSpend: true,
    }),
  });
}

export function validateModelResult(result, assignment) {
  if (!result || result.taskId !== assignment?.taskId ||
      result.assignmentId !== assignment?.assignmentId ||
      result.providerId !== assignment?.providerId) {
    return Object.freeze({ accepted: false, reason: "assignment_identity_mismatch" });
  }
  if (typeof result.output !== "string" || !result.output.trim()) {
    return Object.freeze({ accepted: false, reason: "empty_output" });
  }
  if (!Array.isArray(result.evidence) || result.evidence.length === 0) {
    return Object.freeze({ accepted: false, reason: "evidence_required" });
  }
  if (result.selfVerified === true) {
    return Object.freeze({ accepted: false, reason: "self_verification_not_independent" });
  }
  return Object.freeze({
    accepted: true,
    reason: "awaiting_independent_reviewer",
    output: result.output,
    evidence: result.evidence,
    finalSuccess: false,
  });
}

export const modelRoutingPolicy = Object.freeze({
  taskTypes: Object.keys(ROUTES),
  maxAssignments: 8,
  callsExecutedByPlanner: false,
  requiresIndependentReview: true,
});
