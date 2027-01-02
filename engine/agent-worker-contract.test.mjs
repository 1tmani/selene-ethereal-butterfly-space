import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const worker = await readFile(
  new URL('../supabase/functions/agent-worker/index.ts', import.meta.url),
  'utf8',
);
const urlPolicy = await readFile(
  new URL('../supabase/functions/agent-worker/url-policy.ts', import.meta.url),
  'utf8',
);

test('agent worker requires the exact repository workflow identity', () => {
  assert.match(worker, /createRemoteJWKSet/);
  assert.match(worker, /audience: "selene-agent-worker"/);
  assert.match(worker, /payload\.repository !== EXPECTED_REPO/);
  assert.match(worker, /payload\.ref !== "refs\/heads\/main"/);
  assert.match(worker, /payload\.workflow_ref !== EXPECTED_WORKFLOW/);
});

test('first worker only fetches allowlisted public RSS feeds', () => {
  assert.match(worker, /task\.task_type !== "research\.rss_fetch"/);
  assert.match(worker, /safeFeedUrl/);
  assert.match(worker, /safeRedirectUrl/);
  assert.match(worker, /redirect: "manual"/);
  assert.match(worker, /xml\.length > 1_000_000/);
  assert.match(worker, /slice\(0, 15\)/);
  assert.match(urlPolicy, /url\.hostname === "news\.google\.com"/);
  assert.match(urlPolicy, /url\.hostname === "www\.bing\.com"/);
  assert.match(urlPolicy, /url\.protocol !== "https:"/);
  assert.match(urlPolicy, /url\.port/);
});

test('worker uses leased task RPCs and records evidence/checkpoints before completion', () => {
  for (const rpc of ['agent_claim_task','agent_record_evidence','agent_save_checkpoint','agent_finish_task','agent_fail_task']) {
    assert.match(worker, new RegExp(`rpc\\("${rpc}"`));
  }
  assert.ok(worker.indexOf('agent_record_evidence') < worker.indexOf('agent_finish_task'));
  assert.ok(worker.indexOf('agent_save_checkpoint') < worker.indexOf('agent_finish_task'));
  assert.match(worker, /p_lease_seconds: 120/);
});
