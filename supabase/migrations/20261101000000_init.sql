-- Orbact website schema.
-- Security model: RLS on every table with NO policies, and no table privileges for anon/authenticated.
-- The website writes through validated server routes using the secret key; n8n uses the n8n_worker role,
-- which can only call the queue functions below.

create extension if not exists vector with schema extensions;
create extension if not exists citext with schema extensions;
create extension if not exists pgcrypto with schema extensions;
create extension if not exists pg_cron with schema pg_catalog;

-- ── Source tables ──────────────────────────────────────────────────────────────

create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 120),
  email extensions.citext not null check (char_length(email) <= 254),
  company text not null default '' check (char_length(company) <= 160),
  service text not null default 'not-sure',
  budget text not null default 'undisclosed',
  message text not null check (char_length(message) between 20 and 4000),
  discovery_call boolean not null default false,
  preferred_times text not null default '' check (char_length(preferred_times) <= 300),
  ip_hash text,
  status text not null default 'pending' check (status in ('pending', 'processing', 'done', 'failed'))
);

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email extensions.citext not null unique check (char_length(email) <= 254),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'unsubscribed')),
  token_hash text,                       -- sha256 of the confirm/unsubscribe token; raw token never stored here
  token_expires_at timestamptz,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  ip_hash text
);

create table public.chat_sessions (
  id uuid primary key,
  created_at timestamptz not null default now(),
  last_active_at timestamptz not null default now(),
  ip_hash text,
  message_count int not null default 0,
  handoff_requested boolean not null default false
);

create table public.chat_messages (
  id bigint generated always as identity primary key,
  session_id uuid not null references public.chat_sessions (id) on delete cascade,
  created_at timestamptz not null default now(),
  role text not null check (role in ('user', 'assistant', 'tool')),
  content text not null check (char_length(content) <= 8000),
  input_tokens int not null default 0,
  output_tokens int not null default 0,
  cost_usd numeric(10, 6) not null default 0
);
create index chat_messages_session_idx on public.chat_messages (session_id, created_at);
create index chat_messages_created_idx on public.chat_messages (created_at);

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  source text not null check (source in ('chat', 'scoper')),
  kind text not null check (kind in ('lead', 'discovery_call', 'handoff')),
  session_id uuid references public.chat_sessions (id) on delete set null,
  name text not null default '' check (char_length(name) <= 120),
  email extensions.citext check (char_length(email) <= 254),
  company text not null default '' check (char_length(company) <= 160),
  summary text not null default '' check (char_length(summary) <= 2000),
  preferred_times text not null default '' check (char_length(preferred_times) <= 300),
  status text not null default 'pending' check (status in ('pending', 'processing', 'done', 'failed'))
);

create table public.data_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email extensions.citext not null check (char_length(email) <= 254),
  kind text not null check (kind in ('access', 'deletion')),
  status text not null default 'pending' check (status in ('pending', 'processing', 'done', 'failed')),
  ip_hash text
);

-- Hybrid retrieval store for the assistant (gte-small, 384 dims).
create table public.kb_chunks (
  id bigint generated always as identity primary key,
  source text not null,                  -- 'company-doc' | 'sanity:<type>'
  source_id text not null,
  title text not null default '',
  content text not null,
  embedding extensions.vector(384) not null,
  fts tsvector generated always as (to_tsvector('english', title || ' ' || content)) stored,
  updated_at timestamptz not null default now(),
  unique (source, source_id)
);
create index kb_chunks_embedding_idx on public.kb_chunks using hnsw (embedding extensions.vector_cosine_ops);
create index kb_chunks_fts_idx on public.kb_chunks using gin (fts);

-- Ops log for automations. IDs and outcomes only, never PII.
create table public.automation_logs (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  workflow text not null,
  job_id uuid,
  level text not null check (level in ('info', 'warn', 'error')),
  message text not null check (char_length(message) <= 1000)
);
create index automation_logs_created_idx on public.automation_logs (created_at);

create table public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  hits int not null default 1,
  primary key (key, window_start)
);

-- ── Outbox: one queue for every automation ────────────────────────────────────

create table public.outbox (
  id uuid primary key default gen_random_uuid(),   -- doubles as idempotency key for n8n side effects
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('contact.created', 'newsletter.confirm', 'lead.created', 'data_request.created')),
  entity_id uuid not null,
  payload jsonb not null default '{}',            -- transient data (e.g. confirm token); cleared on completion
  status text not null default 'pending' check (status in ('pending', 'processing', 'retry', 'done', 'dead_letter')),
  attempts int not null default 0,
  next_attempt_at timestamptz not null default now(),
  locked_at timestamptz,
  last_error text,
  processed_at timestamptz,
  unique (kind, entity_id)
);
create index outbox_ready_idx on public.outbox (next_attempt_at) where status in ('pending', 'retry', 'processing');

-- Enqueue on insert, so the database write is the source of truth whether or not n8n is running.
create function public.enqueue_outbox() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.outbox (kind, entity_id) values (tg_argv[0], new.id) on conflict do nothing;
  return new;
end $$;

create trigger contact_enqueue after insert on public.contact_submissions
  for each row execute function public.enqueue_outbox('contact.created');
create trigger lead_enqueue after insert on public.leads
  for each row execute function public.enqueue_outbox('lead.created');
create trigger data_request_enqueue after insert on public.data_requests
  for each row execute function public.enqueue_outbox('data_request.created');

-- Newsletter confirmations are enqueued by the API with the raw token in payload (it must reach the email).
create function public.request_newsletter_confirmation(p_email text, p_token text, p_ip_hash text)
returns void language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  insert into public.newsletter_subscribers (email, token_hash, token_expires_at, ip_hash)
  values (p_email, encode(extensions.digest(p_token, 'sha256'), 'hex'), now() + interval '48 hours', p_ip_hash)
  on conflict (email) do update
    set token_hash = excluded.token_hash, token_expires_at = excluded.token_expires_at,
        status = case when public.newsletter_subscribers.status = 'confirmed' then 'confirmed' else 'pending' end
  returning id into v_id;

  -- Already confirmed: no email, and don't reveal that to the caller.
  if (select status from public.newsletter_subscribers where id = v_id) = 'confirmed' then return; end if;

  insert into public.outbox (kind, entity_id, payload)
  values ('newsletter.confirm', v_id, jsonb_build_object('token', p_token))
  on conflict (kind, entity_id) do update
    set payload = excluded.payload, status = 'pending', attempts = 0, next_attempt_at = now(), last_error = null;
end $$;

create function public.confirm_newsletter(p_token text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_count int;
begin
  update public.newsletter_subscribers
     set status = 'confirmed', confirmed_at = now(), token_hash = null, token_expires_at = null
   where token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex') and token_expires_at > now();
  get diagnostics v_count = row_count;
  return v_count > 0;
end $$;

-- n8n: claim a batch. Stale 'processing' jobs (worker crashed) are reclaimed after 15 minutes.
create function public.claim_jobs(p_limit int default 10)
returns table (job_id uuid, kind text, attempts int, entity jsonb, payload jsonb)
language plpgsql security definer set search_path = '' as $$
begin
  return query
  with picked as (
    select o.id from public.outbox o
     where (o.status in ('pending', 'retry') and o.next_attempt_at <= now())
        or (o.status = 'processing' and o.locked_at < now() - interval '15 minutes')
     order by o.created_at
     limit least(greatest(p_limit, 1), 50)
     for update skip locked
  ), claimed as (
    update public.outbox o set status = 'processing', locked_at = now(), attempts = o.attempts + 1
      from picked where o.id = picked.id
    returning o.id, o.kind, o.attempts, o.entity_id, o.payload
  )
  select c.id, c.kind, c.attempts,
    case c.kind
      when 'contact.created' then (select to_jsonb(s) - 'ip_hash' from public.contact_submissions s where s.id = c.entity_id)
      when 'lead.created' then (select to_jsonb(l) from public.leads l where l.id = c.entity_id)
      when 'data_request.created' then (select to_jsonb(d) - 'ip_hash' from public.data_requests d where d.id = c.entity_id)
      when 'newsletter.confirm' then (select jsonb_build_object('id', n.id, 'email', n.email) from public.newsletter_subscribers n where n.id = c.entity_id)
    end,
    c.payload
  from claimed c;
end $$;

-- n8n: report the outcome. Failures back off exponentially; after 5 attempts the job is dead-lettered.
create function public.complete_job(p_job_id uuid, p_ok boolean, p_error text default null)
returns text language plpgsql security definer set search_path = '' as $$
declare v_job public.outbox; v_status text;
begin
  select * into v_job from public.outbox where id = p_job_id for update;
  if not found or v_job.status <> 'processing' then return 'ignored'; end if;  -- idempotent

  v_status := case when p_ok then 'done' when v_job.attempts >= 5 then 'dead_letter' else 'retry' end;
  update public.outbox
     set status = v_status,
         processed_at = case when p_ok then now() else null end,
         next_attempt_at = case when v_status = 'retry' then now() + make_interval(mins => power(2, v_job.attempts)::int) else next_attempt_at end,
         last_error = left(p_error, 500),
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
          case when p_ok then 'done' else v_status || ': ' || coalesce(left(p_error, 300), 'unknown error') end);
  return v_status;
end $$;

-- n8n weekly digest: counts only, plus lead summaries for the founder's inbox.
create function public.weekly_digest()
returns jsonb language sql security definer set search_path = '' as $$
  select jsonb_build_object(
    'since', now() - interval '7 days',
    'contacts', (select count(*) from public.contact_submissions where created_at > now() - interval '7 days'),
    'discovery_calls', (select count(*) from public.contact_submissions where discovery_call and created_at > now() - interval '7 days'),
    'chat_leads', (select count(*) from public.leads where created_at > now() - interval '7 days'),
    'chat_sessions', (select count(*) from public.chat_sessions where created_at > now() - interval '7 days'),
    'new_subscribers', (select count(*) from public.newsletter_subscribers where confirmed_at > now() - interval '7 days'),
    'dead_letters', (select count(*) from public.outbox where status = 'dead_letter'),
    'stuck', (select count(*) from public.outbox where status in ('pending', 'retry') and created_at < now() - interval '1 hour'),
    'leads', coalesce((select jsonb_agg(jsonb_build_object('name', name, 'company', company, 'service', service, 'call', discovery_call, 'at', created_at) order by created_at desc)
                         from public.contact_submissions where created_at > now() - interval '7 days'), '[]')
  )
$$;

-- n8n error alerting: dead letters and stuck jobs since a timestamp.
create function public.queue_health(p_since timestamptz)
returns table (job_id uuid, kind text, status text, attempts int, last_error text, created_at timestamptz)
language sql security definer set search_path = '' as $$
  select id, kind, status, attempts, last_error, created_at from public.outbox
   where (status = 'dead_letter' and coalesce(processed_at, created_at) >= p_since)
      or (status in ('pending', 'retry') and created_at < now() - interval '1 hour')
   order by created_at
   limit 50
$$;

-- ── Rate limiting (fixed window) ──────────────────────────────────────────────

create function public.rl_hit(p_key text, p_window_seconds int, p_max int)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_window timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
        v_hits int;
begin
  insert into public.rate_limits (key, window_start) values (p_key, v_window)
  on conflict (key, window_start) do update set hits = public.rate_limits.hits + 1
  returning hits into v_hits;
  return v_hits <= p_max;
end $$;

-- ── Assistant helpers ────────────────────────────────────────────────────────

create function public.match_kb_chunks(p_embedding extensions.vector(384), p_query text, p_count int default 6)
returns table (id bigint, source text, title text, content text, score float)
language sql stable security definer set search_path = '' as $$
  -- Reciprocal-rank fusion of vector and full-text results.
  with v as (
    select k.id, row_number() over (order by k.embedding operator(extensions.<=>) p_embedding) as r
      from public.kb_chunks k order by k.embedding operator(extensions.<=>) p_embedding limit 20
  ), f as (
    select k.id, row_number() over (order by ts_rank_cd(k.fts, q) desc) as r
      from public.kb_chunks k, websearch_to_tsquery('english', p_query) q
     where k.fts @@ q limit 20
  )
  select k.id, k.source, k.title, k.content,
         coalesce(1.0 / (60 + v.r), 0) + coalesce(1.0 / (60 + f.r), 0) as score
    from public.kb_chunks k
    left join v on v.id = k.id
    left join f on f.id = k.id
   where v.id is not null or f.id is not null
   order by score desc
   limit least(greatest(p_count, 1), 12)
$$;

create function public.chat_spend_today()
returns numeric language sql stable security definer set search_path = '' as $$
  select coalesce(sum(cost_usd), 0) from public.chat_messages where created_at >= date_trunc('day', now())
$$;

-- ── GDPR deletion (run by n8n after verifying the request by email) ───────────

create function public.erase_personal_data(p_email text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare r jsonb;
begin
  with c as (delete from public.contact_submissions where email = p_email returning 1),
       n as (delete from public.newsletter_subscribers where email = p_email returning 1),
       l as (delete from public.leads where email = p_email returning 1)
  select jsonb_build_object('contacts', (select count(*) from c), 'subscribers', (select count(*) from n), 'leads', (select count(*) from l)) into r;
  return r;
end $$;

-- ── Retention (see docs/retention.md) ─────────────────────────────────────────

create function public.purge_expired() returns void
language sql security definer set search_path = '' as $$
  delete from public.contact_submissions where created_at < now() - interval '24 months';
  delete from public.leads where created_at < now() - interval '24 months';
  delete from public.data_requests where created_at < now() - interval '24 months';
  delete from public.chat_sessions where last_active_at < now() - interval '90 days';
  delete from public.newsletter_subscribers where status = 'pending' and created_at < now() - interval '7 days';
  delete from public.automation_logs where created_at < now() - interval '30 days';
  delete from public.rate_limits where window_start < now() - interval '2 days';
  delete from public.outbox where status = 'done' and processed_at < now() - interval '30 days';
$$;

select cron.schedule('orbact-purge-expired', '17 3 * * *', 'select public.purge_expired()');

-- ── Lock down ─────────────────────────────────────────────────────────────────

do $$
declare t text;
begin
  foreach t in array array['contact_submissions','newsletter_subscribers','chat_sessions','chat_messages','leads',
                           'data_requests','kb_chunks','automation_logs','rate_limits','outbox'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('alter table public.%I force row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- Functions are callable by PUBLIC by default; restrict them to the server (service_role) and the worker.
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

do $$ begin
  if not exists (select 1 from pg_roles where rolname = 'n8n_worker') then
    create role n8n_worker nologin;   -- LOGIN + password are set out-of-band (docs/n8n.md); never in migrations
  end if;
end $$;
grant usage on schema public to n8n_worker;
grant execute on function public.claim_jobs(int), public.complete_job(uuid, boolean, text),
  public.weekly_digest(), public.queue_health(timestamptz), public.erase_personal_data(text) to n8n_worker;
