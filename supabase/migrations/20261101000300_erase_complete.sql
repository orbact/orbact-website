-- Security review: erasure must cover every table holding the person's data, and match case-insensitively
-- (citext operators are not resolved inside search_path='' functions, so compare lower(text) explicitly).
create or replace function public.erase_personal_data(p_email text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(trim(p_email));
  v_sessions uuid[];
  v_entities uuid[];
  r jsonb;
begin
  select coalesce(array_agg(distinct session_id) filter (where session_id is not null), '{}')
    into v_sessions from public.leads where lower(email::text) = v_email;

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

revoke execute on function public.erase_personal_data(text) from public, anon, authenticated;
grant execute on function public.erase_personal_data(text) to n8n_worker;
