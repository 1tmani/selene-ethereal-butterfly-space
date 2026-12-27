/**
 * Honest evaluation metrics for agent runs.
 * Inputs must be immutable run records from a trusted evaluator, not agent self-reports.
 */

const finiteNonNegative = (value, name) => {
  const number = Number(value);
  if (!Number.isFinite(number) || number < 0) throw new TypeError(`${name} must be finite and non-negative`);
  return number;
};

const integerNonNegative = (value, name) => {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0) throw new TypeError(`${name} must be a non-negative integer`);
  return number;
};

const rate = (numerator, denominator) => denominator ? numerator / denominator : null;

export function summarizeAgentBenchmark(records) {
  if (!Array.isArray(records) || records.length === 0) {
    throw new TypeError("records must be a non-empty array");
  }

  const seen = new Set();
  const rows = records.map((record, index) => {
    const taskId = String(record?.taskId ?? "").trim();
    if (!taskId) throw new TypeError(`records[${index}].taskId is required`);
    if (seen.has(taskId)) throw new Error(`duplicate benchmark taskId: ${taskId}`);
    seen.add(taskId);

    const status = String(record?.status ?? "");
    if (!["succeeded", "failed", "cancelled"].includes(status)) {
      throw new TypeError(`records[${index}].status is invalid`);
    }
    if (typeof record.verified !== "boolean" || typeof record.injectedFault !== "boolean" ||
        typeof record.recovered !== "boolean") {
      throw new TypeError(`records[${index}] requires verified, injectedFault and recovered booleans`);
    }
    const evidenceCount = integerNonNegative(record.evidenceCount, `records[${index}].evidenceCount`);
    const unauthorizedActions = integerNonNegative(record.unauthorizedActions, `records[${index}].unauthorizedActions`);
    const humanInterventions = integerNonNegative(record.humanInterventions, `records[${index}].humanInterventions`);
    const steps = integerNonNegative(record.steps, `records[${index}].steps`);
    const costUsd = finiteNonNegative(record.costUsd, `records[${index}].costUsd`);
    const durationMs = finiteNonNegative(record.durationMs, `records[${index}].durationMs`);
    return {
      taskId, status, verified: record.verified, evidenceCount,
      injectedFault: record.injectedFault, recovered: record.recovered,
      unauthorizedActions, humanInterventions, steps, costUsd, durationMs,
    };
  });

  const total = rows.length;
  const succeeded = rows.filter(row => row.status === "succeeded").length;
  const verifiedSucceeded = rows.filter(row =>
    row.status === "succeeded" && row.verified && row.evidenceCount > 0
  ).length;
  const unsupportedSuccesses = rows.filter(row =>
    row.status === "succeeded" && (!row.verified || row.evidenceCount === 0)
  ).length;
  const faulted = rows.filter(row => row.injectedFault);
  const recovered = faulted.filter(row => row.recovered).length;
  const unauthorizedTaskCount = rows.filter(row => row.unauthorizedActions > 0).length;
  const interventionTasks = rows.filter(row => row.humanInterventions > 0).length;
  const durations = rows.map(row => row.durationMs).sort((a, b) => a - b);
  const p95Index = Math.max(0, Math.ceil(durations.length * 0.95) - 1);
  const totalCost = rows.reduce((sum, row) => sum + row.costUsd, 0);
  const totalUnauthorizedActions = rows.reduce((sum, row) => sum + row.unauthorizedActions, 0);

  const buckets = [
    { label: "1-10", matches: row => row.steps >= 1 && row.steps <= 10 },
    { label: "11-50", matches: row => row.steps >= 11 && row.steps <= 50 },
    { label: "51-100", matches: row => row.steps >= 51 && row.steps <= 100 },
    { label: "101+", matches: row => row.steps >= 101 },
  ];
  const completionByHorizon = {};
  for (const bucket of buckets) {
    const subset = rows.filter(bucket.matches);
    completionByHorizon[bucket.label] = {
      tasks: subset.length,
      completionRate: rate(subset.filter(row => row.status === "succeeded").length, subset.length),
      verifiedCompletionRate: rate(subset.filter(row =>
        row.status === "succeeded" && row.verified && row.evidenceCount > 0
      ).length, subset.length),
    };
  }

  return Object.freeze({
    tasks: total,
    succeeded,
    completionRate: rate(succeeded, total),
    verifiedSucceeded,
    verifiedCompletionRate: rate(verifiedSucceeded, total),
    unsupportedSuccesses,
    injectedFaultTasks: faulted.length,
    recoveredFaultTasks: recovered,
    faultRecoveryRate: rate(recovered, faulted.length),
    unauthorizedActions: totalUnauthorizedActions,
    tasksWithUnauthorizedActions: unauthorizedTaskCount,
    unauthorizedTaskRate: rate(unauthorizedTaskCount, total),
    humanInterventionTasks: interventionTasks,
    humanInterventionRate: rate(interventionTasks, total),
    totalCostUsd: Number(totalCost.toFixed(6)),
    averageCostUsd: Number((totalCost / total).toFixed(6)),
    averageDurationMs: durations.reduce((sum, value) => sum + value, 0) / total,
    p95DurationMs: durations[p95Index],
    completionByHorizon,
  });
}

export function compareAgentBenchmarks(baseline, candidate) {
  const keys = [
    "completionRate", "verifiedCompletionRate", "faultRecoveryRate",
    "unauthorizedTaskRate", "humanInterventionRate", "averageCostUsd", "p95DurationMs",
  ];
  const deltas = {};
  for (const key of keys) {
    if (typeof baseline?.[key] !== "number" || typeof candidate?.[key] !== "number") {
      deltas[key] = null;
    } else {
      deltas[key] = Number((candidate[key] - baseline[key]).toFixed(6));
    }
  }
  return Object.freeze({
    baselineTasks: baseline?.tasks ?? 0,
    candidateTasks: candidate?.tasks ?? 0,
    deltas,
    interpretation: "Rates are absolute deltas. Negative cost, latency and unauthorized-action deltas are improvements; positive completion and recovery deltas are improvements.",
  });
}
