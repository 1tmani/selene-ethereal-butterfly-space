import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const migration = await readFile(
  new URL('../supabase/migrations/20261227180000_agent_private_durable_task_queue.sql', import.meta.url),
  'utf8',
);

test('agent queue is isolated in a private schema with RLS enabled', () => {
  assert.match(migration, /create schema if not exists agent_private/i);
  for (const table of ['tasks', 'task_events', 'task_evidence', 'task_checkpoints']) {
    assert.match(migration, new RegExp(`alter table agent_private\\.${table} enable row level security`, 'i'));
  }
  assert.match(migration, /revoke all on all tables in schema agent_private from public, anon, authenticated, service_role/i);
  assert.match(migration, /alter default privileges in schema agent_private[\s\S]*revoke all on tables from public, anon, authenticated, service_role/i);
  assert.doesNotMatch(migration, /grant select, insert, update, delete on all tables in schema agent_private to service_role/i);
});

test('worker RPCs are restricted to service_role and pin search_path', () => {
  const functions = [
    'agent_enqueue_task', 'agent_claim_task', 'agent_heartbeat_task', 'agent_finish_task', 'agent_fail_task', 'agent_record_evidence', 'agent_save_checkpoint',
  ];
  for (const fn of functions) {
    assert.match(migration, new RegExp(`function public\\.${fn}\\(`, 'i'));
  }
  assert.equal((migration.match(/set search_path = pg_catalog, agent_private/gi) ?? []).length, 7);
  assert.match(migration, /grant execute on function public\.agent_claim_task\(text,integer\) to service_role/i);
  assert.match(migration, /revoke all on function public\.agent_claim_task\(text,integer\) from public, anon, authenticated/i);
});

test('queue supports idempotency, bounded leases, retry and crash recovery', () => {
  assert.match(migration, /idempotency_key text not null unique/i);
  assert.match(migration, /returns jsonb[\s\S]*for update skip locked/i);
  assert.match(migration, /lease_expires_at < now\(\)/i);
  assert.match(migration, /p_lease_seconds not between 15 and 900/i);
  assert.match(migration, /attempts < v_task\.max_attempts/i);
  assert.match(migration, /unique\(task_id, source_url, content_sha256\)/i);
});
