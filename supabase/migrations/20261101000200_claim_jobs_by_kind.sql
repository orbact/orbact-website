-- Each n8n workflow claims only the job kinds it handles (contact, newsletter, lead, data request).
drop function if exists public.claim_jobs(int);

create function public.claim_jobs(p_limit int default 10, p_kinds text[] default null)
returns table (job_id uuid, kind text, attempts int, entity jsonb, payload jsonb)
language plpgsql security definer set search_path = '' as $$
begin
  return query
  with picked as (
    select o.id from public.outbox o
     where (p_kinds is null or o.kind = any (p_kinds))
       and ((o.status in ('pending', 'retry') and o.next_attempt_at <= now())
         or (o.status = 'processing' and o.locked_at < now() - interval '15 minutes'))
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

revoke execute on function public.claim_jobs(int, text[]) from public, anon, authenticated;
grant execute on function public.claim_jobs(int, text[]) to n8n_worker;
