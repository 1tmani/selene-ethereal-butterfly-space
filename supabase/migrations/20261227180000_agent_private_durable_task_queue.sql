-- Durable, private agent task store and lease-based worker queue.
-- This migration is intentionally proposed on a feature branch only.
-- It is NOT applied to the connected production Supabase project.

create schema if not exists agent_private;
revoke all on schema agent_private from public, anon, authenticated;
grant usage on schema agent_private to service_role;

create table if not exists agent_private.tasks (
  id uuid primary key default gen_random_uuid(),
  task_type text not null check (length(task_type) between 1 and 120),
  objective text not null check (length(objective) between 1 and 12000),
  payload jsonb not null default '{}'::jsonb check (pg_column_size(payload) <= 65536),
  status text not null default 'queued'
    check (status in ('queued','running','retry_wait','succeeded','failed','cancelled')),
  priority smallint not null default 100 check (priority between 0 and 1000),
  idempotency_key text not null unique check (length(idempotency_key) between 1 and 240),
  max_attempts smallint not null default 5 check (max_attempts between 1 and 20),
  attempts smallint not null default 0 check (attempts between 0 and max_attempts),
  available_at timestamptz not null default now(),
  worker_id text,
  lease_token uuid,
  lease_expires_at timestamptz,
  result jsonb,
  last_error jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz,
  check (
    (status = 'running' and worker_id is not null and lease_token is not null and lease_expires_at is not null)
    or status <> 'running'
  )
);

create index if not exists agent_tasks_ready_idx
  on agent_private.tasks (priority asc, available_at asc, created_at asc)
  where status in ('queued','retry_wait');
create index if not exists agent_tasks_expired_lease_idx
  on agent_private.tasks (lease_expires_at)
  where status = 'running';

create table if not exists agent_private.task_events (
  id bigint generated always as identity primary key,
  task_id uuid not null references agent_private.tasks(id) on delete cascade,
  event_type text not null check (length(event_type) between 1 and 80),
  from_status text,
  to_status text,
  actor text not null check (length(actor) between 1 and 160),
  details jsonb not null default '{}'::jsonb check (pg_column_size(details) <= 32768),
  created_at timestamptz not null default now()
);
create index if not exists agent_task_events_task_time_idx
  on agent_private.task_events(task_id, created_at desc);

create table if not exists agent_private.task_evidence (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references agent_private.tasks(id) on delete cascade,
  source_url text not null check (length(source_url) between 1 and 2048),
  source_title text,
  source_published_at timestamptz,
  retrieved_at timestamptz not null default now(),
  content_sha256 text not null check (content_sha256 ~ '^[a-f0-9]{64}$'),
  claim text not null check (length(claim) between 1 and 8000),
  confidence numeric(5,4) check (confidence between 0 and 1),
  verifier text,
  verification_status text not null default 'unverified'
    check (verification_status in ('unverified','supported','contradicted','inconclusive')),
  unique(task_id, source_url, content_sha256)
);
create index if not exists agent_task_evidence_task_idx on agent_private.task_evidence(task_id);

create table if not exists agent_private.task_checkpoints (
  task_id uuid primary key references agent_private.tasks(id) on delete cascade,
  workflow_version text not null check (length(workflow_version) between 1 and 120),
  step_index integer not null check (step_index >= 0),
  checkpoint jsonb not null check (pg_column_size(checkpoint) <= 65536),
  input_sha256 text check (input_sha256 is null or input_sha256 ~ '^[a-f0-9]{64}$'),
  output_sha256 text check (output_sha256 is null or output_sha256 ~ '^[a-f0-9]{64}$'),
  updated_at timestamptz not null default now()
);

alter table agent_private.tasks enable row level security;
alter table agent_private.task_events enable row level security;
alter table agent_private.task_evidence enable row level security;
alter table agent_private.task_checkpoints enable row level security;

revoke all on all tables in schema agent_private from public, anon, authenticated, service_role;
revoke all on all sequences in schema agent_private from public, anon, authenticated, service_role;
alter default privileges in schema agent_private
  revoke all on tables from public, anon, authenticated, service_role;
alter default privileges in schema agent_private
  revoke all on sequences from public, anon, authenticated, service_role;
-- Workers call SECURITY DEFINER RPCs only. Direct table grants would let the
-- service role rewrite task_events and weaken the append-only audit trail.

create or replace function public.agent_enqueue_task(
  p_task_type text,
  p_objective text,
  p_payload jsonb,
  p_idempotency_key text,
  p_priority smallint default 100,
  p_max_attempts smallint default 5
) returns uuid
language plpgsql
security definer
set search_path = pg_catalog, agent_private
as $$
declare v_id uuid;
begin
  insert into agent_private.tasks(task_type, objective, payload, idempotency_key, priority, max_attempts)
  values (p_task_type, p_objective, coalesce(p_payload, '{}'::jsonb), p_idempotency_key, p_priority, p_max_attempts)
  on conflict (idempotency_key) do update
    set idempotency_key = excluded.idempotency_key
  returning id into v_id;

  insert into agent_private.task_events(task_id, event_type, to_status, actor)
  select v_id, 'enqueued', 'queued', 'system'
  where not exists (
    select 1 from agent_private.task_events
    where task_id = v_id and event_type = 'enqueued'
  );
  return v_id;
end;
$$;

create or replace function public.agent_claim_task(
  p_worker_id text,
  p_lease_seconds integer default 120
) returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, agent_private
as $$
declare v_task agent_private.tasks%rowtype; v_previous_status text;
begin
  if p_worker_id is null or length(p_worker_id) not between 1 and 160 then
    raise exception 'invalid worker id';
  end if;
  if p_lease_seconds not between 15 and 900 then
    raise exception 'lease must be between 15 and 900 seconds';
  end if;

  with exhausted as (
    update agent_private.tasks
    set status = 'failed', worker_id = null, lease_token = null, lease_expires_at = null,
        completed_at = now(), updated_at = now(),
        last_error = jsonb_build_object('code','lease_expired_attempts_exhausted')
    where status = 'running' and lease_expires_at < now() and attempts >= max_attempts
    returning id
  )
  insert into agent_private.task_events(task_id,event_type,from_status,to_status,actor,details)
  select id,'lease_expired_exhausted','running','failed','system','{"reason":"attempt budget exhausted"}'::jsonb
  from exhausted;

  select * into v_task
  from agent_private.tasks t
  where (
    (t.status in ('queued','retry_wait') and t.available_at <= now())
    or (t.status = 'running' and t.lease_expires_at < now())
  )
  and t.attempts < t.max_attempts
  order by t.priority asc, t.available_at asc, t.created_at asc
  limit 1
  for update skip locked;

  if not found then return null; end if;
  v_previous_status := v_task.status;

  update agent_private.tasks
  set status = 'running',
      attempts = attempts + 1,
      worker_id = p_worker_id,
      lease_token = gen_random_uuid(),
      lease_expires_at = now() + make_interval(secs => p_lease_seconds),
      updated_at = now()
  where id = v_task.id
  returning * into v_task;

  insert into agent_private.task_events(task_id,event_type,from_status,to_status,actor,details)
  values (v_task.id,'claimed',v_previous_status,'running',p_worker_id,
          jsonb_build_object('attempt',v_task.attempts,'lease_expires_at',v_task.lease_expires_at));
  return to_jsonb(v_task);
end;
$$;

create or replace function public.agent_heartbeat_task(
  p_task_id uuid,
  p_lease_token uuid,
  p_lease_seconds integer default 120
) returns boolean
language plpgsql
security definer
set search_path = pg_catalog, agent_private
as $$
begin
  if p_lease_seconds not between 15 and 900 then raise exception 'invalid lease duration'; end if;
  update agent_private.tasks
  set lease_expires_at = now() + make_interval(secs => p_lease_seconds), updated_at = now()
  where id = p_task_id and status = 'running' and lease_token = p_lease_token
    and lease_expires_at > now();
  return found;
end;
$$;

create or replace function public.agent_finish_task(
  p_task_id uuid,
  p_lease_token uuid,
  p_result jsonb
) returns boolean
language plpgsql
security definer
set search_path = pg_catalog, agent_private
as $$
declare v_worker text;
begin
  select worker_id into v_worker from agent_private.tasks
  where id = p_task_id and status = 'running' and lease_token = p_lease_token
    and lease_expires_at > now() for update;
  if not found then return false; end if;

  update agent_private.tasks
  set status = 'succeeded', result = coalesce(p_result, '{}'::jsonb),
      worker_id = null, lease_token = null, lease_expires_at = null,
      completed_at = now(), updated_at = now()
  where id = p_task_id and status = 'running' and lease_token = p_lease_token
    and lease_expires_at > now();
  if not found then return false; end if;
  insert into agent_private.task_events(task_id,event_type,from_status,to_status,actor)
  values (p_task_id,'completed','running','succeeded',coalesce(v_worker,'worker'));
  return true;
end;
$$;

create or replace function public.agent_fail_task(
  p_task_id uuid,
  p_lease_token uuid,
  p_error jsonb,
  p_retry_at timestamptz default null
) returns text
language plpgsql
security definer
set search_path = pg_catalog, agent_private
as $$
declare v_task agent_private.tasks%rowtype; v_next text;
begin
  select * into v_task from agent_private.tasks
  where id = p_task_id and status = 'running' and lease_token = p_lease_token
    and lease_expires_at > now()
  for update;
  if not found then return 'stale_lease'; end if;

  v_next := case when v_task.attempts < v_task.max_attempts and p_retry_at is not null
    then 'retry_wait' else 'failed' end;

  update agent_private.tasks
  set status = v_next, last_error = coalesce(p_error, '{}'::jsonb),
      available_at = case when v_next = 'retry_wait' then greatest(p_retry_at, now()) else available_at end,
      worker_id = null, lease_token = null, lease_expires_at = null,
      completed_at = case when v_next = 'failed' then now() else null end,
      updated_at = now()
  where id = p_task_id;

  insert into agent_private.task_events(task_id,event_type,from_status,to_status,actor,details)
  values (p_task_id,'failed_attempt','running',v_next,coalesce(v_task.worker_id,'worker'),
          jsonb_build_object('attempt',v_task.attempts,'error',coalesce(p_error,'{}'::jsonb)));
  return v_next;
end;
$$;


create or replace function public.agent_record_evidence(
  p_task_id uuid,
  p_lease_token uuid,
  p_source_url text,
  p_source_title text,
  p_source_published_at timestamptz,
  p_content_sha256 text,
  p_claim text,
  p_confidence numeric default null
) returns uuid
language plpgsql
security definer
set search_path = pg_catalog, agent_private
as $$
declare v_id uuid;
begin
  if not exists (
    select 1 from agent_private.tasks
    where id = p_task_id and status = 'running'
      and lease_token = p_lease_token and lease_expires_at > now()
  ) then raise exception 'active task lease required'; end if;

  insert into agent_private.task_evidence(
    task_id,source_url,source_title,source_published_at,content_sha256,claim,confidence
  ) values (
    p_task_id,p_source_url,p_source_title,p_source_published_at,
    p_content_sha256,p_claim,p_confidence
  )
  on conflict(task_id,source_url,content_sha256) do update
    set source_url = excluded.source_url
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.agent_save_checkpoint(
  p_task_id uuid,
  p_lease_token uuid,
  p_workflow_version text,
  p_step_index integer,
  p_checkpoint jsonb,
  p_input_sha256 text default null,
  p_output_sha256 text default null
) returns boolean
language plpgsql
security definer
set search_path = pg_catalog, agent_private
as $$
begin
  if not exists (
    select 1 from agent_private.tasks
    where id = p_task_id and status = 'running'
      and lease_token = p_lease_token and lease_expires_at > now()
  ) then return false; end if;

  insert into agent_private.task_checkpoints(
    task_id,workflow_version,step_index,checkpoint,input_sha256,output_sha256
  ) values (
    p_task_id,p_workflow_version,p_step_index,p_checkpoint,p_input_sha256,p_output_sha256
  )
  on conflict(task_id) do update set
    workflow_version = excluded.workflow_version,
    step_index = excluded.step_index,
    checkpoint = excluded.checkpoint,
    input_sha256 = excluded.input_sha256,
    output_sha256 = excluded.output_sha256,
    updated_at = now()
  where agent_private.task_checkpoints.step_index <= excluded.step_index;
  return found;
end;
$$;

revoke all on function public.agent_enqueue_task(text,text,jsonb,text,smallint,smallint) from public, anon, authenticated;
revoke all on function public.agent_claim_task(text,integer) from public, anon, authenticated;
revoke all on function public.agent_heartbeat_task(uuid,uuid,integer) from public, anon, authenticated;
revoke all on function public.agent_finish_task(uuid,uuid,jsonb) from public, anon, authenticated;
revoke all on function public.agent_fail_task(uuid,uuid,jsonb,timestamptz) from public, anon, authenticated;
grant execute on function public.agent_enqueue_task(text,text,jsonb,text,smallint,smallint) to service_role;
grant execute on function public.agent_claim_task(text,integer) to service_role;
grant execute on function public.agent_heartbeat_task(uuid,uuid,integer) to service_role;
grant execute on function public.agent_finish_task(uuid,uuid,jsonb) to service_role;
grant execute on function public.agent_fail_task(uuid,uuid,jsonb,timestamptz) to service_role;
revoke all on function public.agent_record_evidence(uuid,uuid,text,text,timestamptz,text,text,numeric) from public, anon, authenticated;
revoke all on function public.agent_save_checkpoint(uuid,uuid,text,integer,jsonb,text,text) from public, anon, authenticated;
grant execute on function public.agent_record_evidence(uuid,uuid,text,text,timestamptz,text,text,numeric) to service_role;
grant execute on function public.agent_save_checkpoint(uuid,uuid,text,integer,jsonb,text,text) to service_role;

comment on schema agent_private is 'Private durable agent task state. Keep this schema out of the Supabase Data API exposed schemas. Public agent_* RPC wrappers are service_role-only.';
