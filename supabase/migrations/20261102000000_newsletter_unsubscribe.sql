-- Unsubscribe by subscriber id. The site only calls this after verifying the HMAC-signed link
-- (src/lib/newsletter.ts), so the id alone is never enough. The Privacy Policy keeps subscriber data
-- "until you unsubscribe", so the row is deleted, not flagged; re-subscribing starts a fresh double opt-in.
create function public.unsubscribe_newsletter(p_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare v_count int;
begin
  delete from public.outbox where kind = 'newsletter.confirm' and entity_id = p_id;
  delete from public.newsletter_subscribers where id = p_id;
  get diagnostics v_count = row_count;
  return v_count > 0;
end $$;

revoke execute on function public.unsubscribe_newsletter(uuid) from public, anon, authenticated;
