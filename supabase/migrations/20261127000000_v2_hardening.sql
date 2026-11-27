-- V2 hardening on top of the V1 schema. Live n8n workflows call claim_jobs(int, text[]), complete_job(uuid, boolean, text),
-- queue_health(timestamptz), weekly_digest() and erase_personal_data(text): every signature and result shape is kept.
-- Re-runnable: each statement is idempotent.

-- 1. Idempotency keys (client UUID per submit): double-clicks and retries never create duplicate rows or emails.
alter table public.contact_submissions add column if not exists idempotency_key uuid;
alter table public.leads add column if not exists idempotency_key uuid;
alter table public.data_requests add column if not exists idempotency_key uuid;
create unique index if not exists contact_submissions_idempotency_key_idx on public.contact_submissions (idempotency_key);
create unique index if not exists leads_idempotency_key_idx on public.leads (idempotency_key);
create unique index if not exists data_requests_idempotency_key_idx on public.data_requests (idempotency_key);

-- 2. complete_job: backoff 1/5/15/60 min (was 2/4/8/16), and provider errors are scrubbed before they are stored.
-- SMTP errors quote addresses ("550 <ada@example.com> unknown"), which must not land in outbox or automation_logs.
create or replace function public.complete_job(p_job_id uuid, p_ok boolean, p_error text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_job public.outbox;
  v_status text;
  v_error text := nullif(left(regexp_replace(regexp_replace(coalesce(p_error, ''),
                    '\S+@\S+', '[email]', 'g'), '\d{1,3}(\.\d{1,3}){3}', '[ip]', 'g'), 300), '');
begin
  select * into v_job from public.outbox where id = p_job_id for update;
  if not found or v_job.status <> 'processing' then return 'ignored'; end if;  -- idempotent

  v_status := case when p_ok then 'done' when v_job.attempts >= 5 then 'dead_letter' else 'retry' end;
  update public.outbox
     set status = v_status,
         processed_at = case when v_status in ('done', 'dead_letter') then now() else null end,
         next_attempt_at = case when v_status = 'retry'
                                then now() + make_interval(mins => (array[1, 5, 15, 60])[least(greatest(v_job.attempts, 1), 4)])
                                else next_attempt_at end,
         last_error = case when p_ok then null else v_error end,
         locked_at = null,
         payload = case when v_status in ('done', 'dead_letter') then '{}'::jsonb else payload end
   where id = p_job_id;

  if v_status in ('done', 'dead_letter') then
    case v_job.kind
      when 'contact.created' then update public.contact_submissions set status = case when p_ok then 'done' else 'failed' end where id = v_job.entity_id;
      when 'lead.created' then update public.leads set status = case when p_ok then 'done' else 'failed' end where id = v_job.entity_id;
      when 'data_request.created' then update public.data_requests set status = case when p_ok then 'done' else 'failed' end where id = v_job.entity_id;
      else null;
    end case;
  end if;

  insert into public.automation_logs (workflow, job_id, level, message)
  values (v_job.kind, p_job_id, case when p_ok then 'info' when v_status = 'dead_letter' then 'error' else 'warn' end,
          case when p_ok then 'done' else v_status || ': ' || coalesce(v_error, 'unknown error') end);
  return v_status;
end $$;

-- 3. erase_personal_data: also erase chats where the person typed their address but no lead was captured.
create or replace function public.erase_personal_data(p_email text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_sessions uuid[];
  v_entities uuid[];
  r jsonb;
begin
  -- An empty or malformed address would match every chat message below; erase nothing instead.
  if v_email !~ '^[^@\s]+@[^@\s]+$' then
    return jsonb_build_object('contacts', 0, 'subscribers', 0, 'leads', 0, 'chat_sessions', 0, 'data_requests', 0);
  end if;

  select coalesce(array_agg(distinct x.sid), '{}') into v_sessions from (
    select session_id as sid from public.leads where lower(email::text) = v_email and session_id is not null
    union
    select session_id from public.chat_messages where position(v_email in lower(content)) > 0
  ) x;

  select coalesce(array_agg(id), '{}') into v_entities from (
    select id from public.contact_submissions where lower(email::text) = v_email
    union all select id from public.newsletter_subscribers where lower(email::text) = v_email
    union all select id from public.leads where lower(email::text) = v_email
    union all select id from public.data_requests where lower(email::text) = v_email
  ) x;

  delete from public.outbox where entity_id = any (v_entities);

  with c as (delete from public.contact_submissions where lower(email::text) = v_email returning 1),
       n as (delete from public.newsletter_subscribers where lower(email::text) = v_email returning 1),
       l as (delete from public.leads where lower(email::text) = v_email returning 1),
       s as (delete from public.chat_sessions where id = any (v_sessions) returning 1),  -- cascades to chat_messages
       d as (delete from public.data_requests where lower(email::text) = v_email returning 1)
  select jsonb_build_object('contacts', (select count(*) from c), 'subscribers', (select count(*) from n), 'leads', (select count(*) from l),
                            'chat_sessions', (select count(*) from s), 'data_requests', (select count(*) from d)) into r;
  return r;
end $$;

-- 4. Retention, per docs/retention.md (logs 90 days, rate limits 1 day, dead letters 90 days).
create or replace function public.purge_expired() returns void
language sql security definer set search_path = '' as $$
  delete from public.contact_submissions where created_at < now() - interval '24 months';
  delete from public.leads where created_at < now() - interval '24 months';
  delete from public.data_requests where created_at < now() - interval '24 months';
  delete from public.chat_sessions where last_active_at < now() - interval '90 days';
  delete from public.newsletter_subscribers where status = 'pending' and created_at < now() - interval '7 days';
  delete from public.automation_logs where created_at < now() - interval '90 days';
  delete from public.rate_limits where window_start < now() - interval '1 day';
  delete from public.outbox where status = 'done' and processed_at < now() - interval '30 days';
  delete from public.outbox where status = 'dead_letter' and coalesce(processed_at, created_at) < now() - interval '90 days';
$$;

-- 5. Privileges. The schema-scoped default-privilege revoke in 20261101000000 cannot remove PUBLIC's *global*
-- default EXECUTE on functions (Postgres adds per-schema defaults to the global ones), so revoke it globally.
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges revoke execute on functions from public;
-- Site-facing RPCs, granted explicitly instead of relying on Supabase's default grants to service_role.
grant execute on function public.rl_hit(text, int, int), public.request_newsletter_confirmation(text, text, text),
  public.confirm_newsletter(text), public.unsubscribe_newsletter(uuid),
  public.match_kb_chunks(extensions.vector, text, int), public.chat_spend_today() to service_role;
