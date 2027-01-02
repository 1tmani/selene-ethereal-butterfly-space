/**
 * Bounded retry policy for durable agent workers.
 * Pure decision logic: callers persist the returned decision and schedule the retry.
 */
const RETRYABLE = new Set([
  "network", "timeout", "rate_limit", "provider_5xx",
  "transient_database", "worker_interrupted", "lease_expired",
]);
const NON_RETRYABLE = new Set([
  "invalid_input", "policy_denied", "approval_required",
  "authentication", "authorization", "not_found", "budget_exceeded",
]);
const integer = (value, name, min = 0, max = Number.MAX_SAFE_INTEGER) => {
  if (!Number.isInteger(value) || value < min || value > max) {
    throw new RangeError(`${name} must be an integer between ${min} and ${max}`);
  }
  return value;
};
const iso = value => {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) throw new TypeError("now must be a valid timestamp");
  return date;
};
/**
 * attempt is the current attempt number, starting at 1.
 * maxAttempts includes the current attempt.
 * random is injected so benchmark runs are reproducible.
 */
export function decideRetry(input, now = new Date().toISOString()) {
  const attempt = integer(input?.attempt, "attempt", 1);
  const maxAttempts = integer(input?.maxAttempts, "maxAttempts", 1);
  const baseDelayMs = integer(input?.baseDelayMs ?? 1000, "baseDelayMs", 1);
  const maxDelayMs = integer(input?.maxDelayMs ?? 60000, "maxDelayMs", 1);
  const retryAfterMs = input?.retryAfterMs == null ? 0 :
    integer(input.retryAfterMs, "retryAfterMs", 0, 86400000);
  const random = input?.random ?? 0.5;
  if (typeof random !== "number" || !Number.isFinite(random) || random < 0 || random >= 1) {
    throw new RangeError("random must be in [0, 1)");
  }
  const errorClass = String(input?.errorClass ?? "");
  if (!RETRYABLE.has(errorClass) && !NON_RETRYABLE.has(errorClass)) {
    throw new TypeError("errorClass must be a recognized failure category");
  }
  if (NON_RETRYABLE.has(errorClass)) {
    return Object.freeze({ retry: false, attempt, maxAttempts, errorClass,
      reason: "non_retryable_failure", delayMs: null, nextAttemptAt: null });
  }
  if (attempt >= maxAttempts) {
    return Object.freeze({ retry: false, attempt, maxAttempts, errorClass,
      reason: "attempt_limit_reached", delayMs: null, nextAttemptAt: null });
  }
  const exponent = Math.min(attempt - 1, 30);
  const backoffCap = Math.min(maxDelayMs, baseDelayMs * (2 ** exponent));
  const jitteredBackoff = Math.floor(random * backoffCap);
  const delayMs = Math.max(jitteredBackoff, retryAfterMs);
  const nextAttemptAt = new Date(iso(now).getTime() + delayMs).toISOString();
  return Object.freeze({ retry: true, attempt, maxAttempts, errorClass,
    reason: retryAfterMs > jitteredBackoff ? "provider_retry_after" : "bounded_exponential_backoff",
    delayMs, nextAttemptAt });
}
export const retryPolicy = Object.freeze({
  retryableErrors: [...RETRYABLE], nonRetryableErrors: [...NON_RETRYABLE],
  defaultBaseDelayMs: 1000, defaultMaxDelayMs: 60000, maximumRetryAfterMs: 86400000,
});
