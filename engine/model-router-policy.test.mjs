import test from 'node:test';
import assert from 'node:assert/strict';
import { planModelAssignments, validateModelResult } from './model-router-policy.mjs';

const provider = (id, capabilities, extra = {}) => ({
  id, kind: 'mcp_agent', capabilities, connected: true, enabled: true,
  maxParallel: 2, costPer1kTokensUsd: 0, supportsBlindRounds: true, ...extra,
});
const task = { id: 'task-1', type: 'research', objective: 'Find and compare verified market data' };

test('plans parallel work only for connected capable providers', () => {
  const plan = planModelAssignments({
    task,
    providers: [
      provider('claude', ['web_research', 'long_context']),
      provider('grok', ['web_research', 'long_context']),
      provider('gemini', ['vision']),
      provider('not-connected', ['web_research', 'long_context'], { connected: false }),
    ],
    maxAssignments: 2,
    blind: true,
  });
  assert.equal(plan.status, 'planned');
  assert.equal(plan.parallel, true);
  assert.deepEqual(plan.assignments.map(x => x.providerId), ['claude', 'grok']);
  assert.ok(plan.assignments.every(x => x.blind));
  assert.equal(plan.blockedProviders[0].reason, 'provider_not_connected');
  assert.equal(plan.policy.callsExecuted, false);
});

test('does not dispatch a model whose estimated cost exceeds remaining budget', () => {
  const plan = planModelAssignments({
    task,
    providers: [provider('paid-model', ['web_research', 'long_context'], { kind: 'api_model', costPer1kTokensUsd: 0.02 })],
    estimatedTokens: 10000,
    budgetRemainingUsd: 0.05,
  });
  assert.equal(plan.status, 'blocked');
  assert.equal(plan.reason, 'budget_or_cost_metadata_blocked');
  assert.deepEqual(plan.skippedForBudget, ['paid-model']);
});

test('unknown cost is not represented as free and is not selected ahead of priced options', () => {
  const plan = planModelAssignments({
    task,
    providers: [
      provider('unknown-cost', ['web_research', 'long_context'], { costPer1kTokensUsd: null }),
      provider('known-free', ['web_research', 'long_context'], { costPer1kTokensUsd: 0 }),
    ],
    budgetRemainingUsd: 0,
  });
  assert.deepEqual(plan.assignments.map(x => x.providerId), ['known-free']);
  assert.deepEqual(plan.skippedForUnknownCost, ['unknown-cost']);
  assert.equal(plan.estimatedKnownCostUsd, 0);
});

test('blocks when no connected provider supports requested capabilities', () => {
  const plan = planModelAssignments({ task, providers: [provider('vision-only', ['vision'])] });
  assert.equal(plan.status, 'blocked');
  assert.equal(plan.reason, 'no_connected_provider_matches_capabilities');
});

test('validates provider result identity and evidence before reviewer handoff', () => {
  const assignment = {
    taskId: 'task-1', assignmentId: 'task-1:claude', providerId: 'claude',
  };
  assert.equal(validateModelResult({
    taskId: 'task-1', assignmentId: 'task-1:other', providerId: 'claude',
    output: 'answer', evidence: [{ url: 'https://example.com' }],
  }, assignment).reason, 'assignment_identity_mismatch');
  assert.equal(validateModelResult({
    ...assignment, output: 'answer', evidence: [],
  }, assignment).reason, 'evidence_required');
  assert.equal(validateModelResult({
    ...assignment, output: 'answer', evidence: [{ url: 'https://example.com' }], selfVerified: true,
  }, assignment).reason, 'self_verification_not_independent');
  const accepted = validateModelResult({
    ...assignment, output: 'answer', evidence: [{ url: 'https://example.com' }],
  }, assignment);
  assert.equal(accepted.accepted, true);
  assert.equal(accepted.finalSuccess, false);
});

test('rejects malformed budgets and concurrency bounds', () => {
  assert.throws(() => planModelAssignments({ task, providers: [], budgetRemainingUsd: -1 }), /budgetRemainingUsd/);
  assert.throws(() => planModelAssignments({ task, providers: [], maxAssignments: 9 }), /maxAssignments/);
  assert.throws(() => planModelAssignments({ task, providers: [provider('bad', ['web_research', 'long_context'], { maxParallel: 0 })] }), /maxParallel/);
});


test('blocks unknown-cost API models even when a positive budget is configured', () => {
  const plan = planModelAssignments({
    task,
    providers: [
      provider('unknown-api-cost', ['web_research', 'long_context'], {
        kind: 'api_model', costPer1kTokensUsd: null,
      }),
    ],
    estimatedTokens: 10000,
    budgetRemainingUsd: 5,
  });
  assert.equal(plan.status, 'blocked');
  assert.deepEqual(plan.skippedForUnknownCost, ['unknown-api-cost']);
  assert.equal(plan.estimatedKnownCostUsd, 0);
});
