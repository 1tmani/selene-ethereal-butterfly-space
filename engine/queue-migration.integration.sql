\set ON_ERROR_STOP on

SET ROLE service_role;

DO $$
DECLARE
  v_task_id uuid;
  v_duplicate_id uuid;
  v_claim jsonb;
  v_lease uuid;
  v_evidence_id uuid;
  v_checkpoint_saved boolean;
  v_retry_status text;
BEGIN
  v_task_id := public.agent_enqueue_task(
    'research.rss_fetch', 'CI durable queue fixture',
    jsonb_build_object('feed_url', 'https://news.google.com/rss'),
    'ci-durable-queue-idempotency-fixture', 10::smallint, 2::smallint
  );
  v_duplicate_id := public.agent_enqueue_task(
    'research.rss_fetch', 'CI duplicate fixture',
    jsonb_build_object('feed_url', 'https://news.google.com/rss'),
    'ci-durable-queue-idempotency-fixture', 10::smallint, 2::smallint
  );
  IF v_task_id <> v_duplicate_id THEN
    RAISE EXCEPTION 'idempotent enqueue returned different task IDs';
  END IF;

  v_claim := public.agent_claim_task('ci-worker', 60);
  IF v_claim IS NULL OR v_claim->>'id' <> v_task_id::text THEN
    RAISE EXCEPTION 'worker did not claim expected task';
  END IF;
  v_lease := (v_claim->>'lease_token')::uuid;

  v_evidence_id := public.agent_record_evidence(
    v_task_id, v_lease, 'https://news.google.com/rss', 'CI evidence',
    clock_timestamp(), repeat('a', 64), 'CI evidence claim', 0.9
  );
  IF v_evidence_id IS NULL THEN
    RAISE EXCEPTION 'evidence write failed';
  END IF;

  v_checkpoint_saved := public.agent_save_checkpoint(
    v_task_id, v_lease, 'ci-v1', 1,
    '{"step":"fetch","complete":true}'::jsonb, null, repeat('b', 64)
  );
  IF NOT v_checkpoint_saved THEN
    RAISE EXCEPTION 'checkpoint write failed';
  END IF;

  v_retry_status := public.agent_fail_task(
    v_task_id, v_lease, '{"code":"ci_transient"}'::jsonb, clock_timestamp() + interval '1 second'
  );
  IF v_retry_status <> 'retry_wait' THEN
    RAISE EXCEPTION 'transient failure did not schedule retry';
  END IF;
END;
$$;

RESET ROLE;

-- End the failure transaction before sleeping: PostgreSQL now() is fixed at
-- transaction start, so sleeping inside the same DO block cannot advance it.
SELECT pg_sleep(1.1);

SET ROLE service_role;

DO $$
DECLARE
  v_task_id uuid;
  v_claim jsonb;
  v_lease uuid;
  v_finished boolean;
BEGIN
  v_claim := public.agent_claim_task('ci-worker-restarted', 60);
  IF v_claim IS NULL THEN
    RAISE EXCEPTION 'task was not recoverable after retry delay';
  END IF;
  v_task_id := (v_claim->>'id')::uuid;
  v_lease := (v_claim->>'lease_token')::uuid;

  v_finished := public.agent_finish_task(v_task_id, v_lease, '{"status":"verified_fixture"}'::jsonb);
  IF NOT v_finished THEN
    RAISE EXCEPTION 'task completion failed';
  END IF;
  IF public.agent_claim_task('ci-worker-after-completion', 60) IS NOT NULL THEN
    RAISE EXCEPTION 'completed task was claimed again';
  END IF;

  IF has_function_privilege('anon', 'public.agent_claim_task(text,integer)', 'EXECUTE') THEN
    RAISE EXCEPTION 'anon can execute privileged claim RPC';
  END IF;
  IF has_schema_privilege('anon', 'agent_private', 'USAGE') THEN
    RAISE EXCEPTION 'anon can access private schema';
  END IF;
  IF NOT has_function_privilege('service_role', 'public.agent_claim_task(text,integer)', 'EXECUTE') THEN
    RAISE EXCEPTION 'service_role cannot execute claim RPC';
  END IF;
  IF has_table_privilege('service_role', 'agent_private.task_events', 'SELECT')
     OR has_table_privilege('service_role', 'agent_private.task_events', 'INSERT')
     OR has_table_privilege('service_role', 'agent_private.task_events', 'UPDATE')
     OR has_table_privilege('service_role', 'agent_private.task_events', 'DELETE') THEN
    RAISE EXCEPTION 'service_role has direct access to append-only task_events';
  END IF;
  IF has_table_privilege('service_role', 'agent_private.tasks', 'UPDATE') THEN
    RAISE EXCEPTION 'service_role has direct task-table write access';
  END IF;
  IF NOT has_schema_privilege('service_role', 'agent_private', 'USAGE') THEN
    RAISE EXCEPTION 'service_role lacks private schema usage for SECURITY DEFINER RPCs';
  END IF;
END;
$$;

RESET ROLE;

CREATE TABLE agent_private.future_privilege_fixture(id integer);
DO $$
BEGIN
  IF has_table_privilege('service_role', 'agent_private.future_privilege_fixture', 'SELECT')
     OR has_table_privilege('service_role', 'agent_private.future_privilege_fixture', 'INSERT')
     OR has_table_privilege('service_role', 'agent_private.future_privilege_fixture', 'UPDATE')
     OR has_table_privilege('service_role', 'agent_private.future_privilege_fixture', 'DELETE') THEN
    RAISE EXCEPTION 'future private tables inherited service_role privileges';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM agent_private.tasks
    WHERE idempotency_key = 'ci-durable-queue-idempotency-fixture'
      AND status = 'succeeded'
  ) THEN
    RAISE EXCEPTION 'completed task state was not persisted';
  END IF;
END;
$$;
DROP TABLE agent_private.future_privilege_fixture;
