# Data retention

Enforced daily at 03:17 UTC by `public.purge_expired()` (pg_cron job `orbact-purge-expired`, created by `supabase/migrations/20261101000000_init.sql`; windows set in `20261127000000_v2_hardening.sql`). Change this file and that function together.

| Data | Table | Kept for | Why |
|---|---|---|---|
| Contact and discovery-call enquiries | `contact_submissions` | 24 months after creation | Follow-up and a reasonable sales cycle |
| Assistant leads, discovery calls, handoffs | `leads` | 24 months after creation | Same |
| GDPR access/deletion requests | `data_requests` | 24 months after creation | Evidence that a request was handled |
| Assistant conversations | `chat_sessions` + `chat_messages` (cascade) | 90 days after last activity | Quality review, abuse investigation |
| Unconfirmed newsletter sign-ups | `newsletter_subscribers` (`pending`) | 7 days | Double opt-in window (the link expires after 48 hours) |
| Newsletter subscribers | `newsletter_subscribers` (`confirmed`) | Until they unsubscribe; the row is deleted at once | Consent-based; signed one-click link in every email |
| Automation logs (IDs and outcomes only, no PII) | `automation_logs` | 90 days | Debugging and incident review |
| Rate-limit counters (salted hashes) | `rate_limits` | 1 day | Abuse prevention |
| Delivered automation jobs | `outbox` (`done`) | 30 days after delivery | Audit of deliveries; payloads are cleared on delivery |
| Dead-lettered jobs | `outbox` (`dead_letter`) | 90 days | Investigation; payloads are cleared when the job dies |
| Assistant knowledge base | `kb_chunks` | Until the source content changes | Company content only, no personal data |

## Erasure on request

1. The visitor submits the data-request form (`POST /api/data-request`, kind `access` or `deletion`).
2. n8n workflow 3b emails the founder and asks the requester to confirm by reply, which proves they own the address.
3. After confirmation, n8n (as `n8n_worker`) or the founder (SQL editor) runs `select public.erase_personal_data('<email>')`.
   It matches case-insensitively and deletes contact submissions, leads, newsletter subscription, data requests,
   their queued jobs, and every chat session linked to the person's leads or in which they typed the address.
   It returns the deleted row counts. A blank or malformed address erases nothing.
4. Access requests are answered by the founder from the same tables; nothing is sent automatically.

## No personal data in logs

- Application logs record route names and error codes only, never request bodies, emails, names or IPs.
- `automation_logs` holds job IDs, kinds and outcomes. `complete_job` replaces email addresses and IPv4 addresses
  in provider error messages with `[email]` / `[ip]` before storing them.
- IPs exist only as `sha256(IP_HASH_SALT + ip)`, used for rate limits and abuse spotting. Per-recipient email caps
  use the same salted hash of the address.
