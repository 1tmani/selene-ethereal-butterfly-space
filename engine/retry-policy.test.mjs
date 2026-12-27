import test from "node:test";
import assert from "node:assert/strict";
import { decideRetry } from "./retry-policy.mjs";
const now = "2026-12-27T12:00:00.000Z";

test("uses bounded exponential backoff with injected jitter", () => {
  const result = decideRetry({ attempt: 1, maxAttempts: 5, errorClass: "network",
    baseDelayMs: 1000, maxDelayMs: 10000, random: 0.5 }, now);
  assert.equal(result.retry, true);
  assert.equal(result.delayMs, 500);
  assert.equal(result.nextAttemptAt, "2026-12-27T12:00:00.500Z");
});
test("caps exponential backoff at maxDelayMs", () => {
  const result = decideRetry({ attempt: 10, maxAttempts: 12, errorClass: "timeout",
    baseDelayMs: 1000, maxDelayMs: 4000, random: 0.99 }, now);
  assert.equal(result.delayMs, 3960);
});
test("never retries before provider Retry-After", () => {
  const result = decideRetry({ attempt: 1, maxAttempts: 3, errorClass: "rate_limit",
    baseDelayMs: 1000, maxDelayMs: 2000, retryAfterMs: 7000, random: 0.1 }, now);
  assert.equal(result.delayMs, 7000);
  assert.equal(result.reason, "provider_retry_after");
});
test("does not retry non-retryable policy or input failures", () => {
  for (const errorClass of ["invalid_input", "policy_denied", "approval_required", "budget_exceeded"]) {
    const result = decideRetry({ attempt: 1, maxAttempts: 5, errorClass }, now);
    assert.equal(result.retry, false);
    assert.equal(result.reason, "non_retryable_failure");
    assert.equal(result.nextAttemptAt, null);
  }
});
test("stops when the total attempt budget is exhausted", () => {
  const result = decideRetry({ attempt: 4, maxAttempts: 4, errorClass: "provider_5xx" }, now);
  assert.equal(result.retry, false);
  assert.equal(result.reason, "attempt_limit_reached");
});
test("rejects unknown error classes and invalid bounds", () => {
  assert.throws(() => decideRetry({ attempt: 1, maxAttempts: 3, errorClass: "guess" }, now), /recognized failure/);
  assert.throws(() => decideRetry({ attempt: 0, maxAttempts: 3, errorClass: "network" }, now), /attempt/);
  assert.throws(() => decideRetry({ attempt: 1, maxAttempts: 3, errorClass: "network", random: 1 }, now), /random/);
  assert.throws(() => decideRetry({ attempt: 1, maxAttempts: 3, errorClass: "network", retryAfterMs: 86400001 }, now), /retryAfterMs/);
});
test("is deterministic for reproducible benchmark runs", () => {
  const input = { attempt: 3, maxAttempts: 5, errorClass: "worker_interrupted", random: 0.25 };
  assert.deepEqual(decideRetry(input, now), decideRetry(input, now));
});
