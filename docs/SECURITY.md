# Security

Review date: 2026-11-28 (pre-launch, preview stage). Scope: the Next.js site, its API routes, Supabase, Sanity, the Gemini assistant and the local n8n worker. Checked against OWASP Top 10 (2021), ASVS 4.0 L1 and OWASP Top 10 for LLM Applications (2025). This is a review, not a guarantee: no system is "unhackable".

## Architecture and trust boundaries

```
Browser ──► Vercel (Next.js, Node) ──► Supabase Postgres (EU, secret key, server only)
   │              │                └──► Gemini API (chat + embeddings, server only)
   │              └──► Sanity API (read; Viewer token only in draft mode)
   └──► Cloudflare Turnstile (when keys are set)
n8n (founder's PC, nothing exposed) ──► Supabase as n8n_worker (queue RPCs only) ──► Gmail SMTP
                                    └──► /api/revalidate (HMAC-signed)
Sanity webhook ──► /api/revalidate (Sanity signature)
```

The browser never receives a Supabase key, a Sanity token or the Gemini key. Everything a visitor sends is untrusted until a server route has validated it.

## Controls (verified)

| Area | Control | Evidence |
|---|---|---|
| Headers | Per-request nonce CSP: `script-src 'nonce-…' 'strict-dynamic'`, no `unsafe-inline`/`unsafe-eval` for scripts, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'` (Studio origin only in draft mode); HSTS 2y + preload; `nosniff`; `strict-origin-when-cross-origin`; COOP `same-origin`; restrictive Permissions-Policy; no CORS headers | `e2e/smoke.spec.ts` asserts all of them on every route (CI) |
| Mutating routes | method → same-origin (`Origin`/`Sec-Fetch-Site`) → JSON content type → streamed size cap → Postgres rate limit on a salted IP hash → honeypot → Turnstile → Zod → parameterised supabase-js/RPC | `lib/security/request.ts`, `lib/security/request.test.ts` |
| Database | RLS enabled **and forced** on all 10 tables; all grants revoked from `anon`/`authenticated`; no policies (deny by default); functions revoked from `public`; n8n connects as `n8n_worker`, which can only run the queue RPCs | `supabase/migrations/20261101000000_init.sql` (lock-down block) |
| Server-to-server | `/api/revalidate` accepts a Sanity signature or an n8n HMAC-SHA256 over `t.body`, 5-minute window, constant-time compare | `lib/security/hmac.ts`, `app/api/routes.test.ts` |
| Secrets | Env vars only; `.env*` gitignored; server-only modules import `server-only`; the build output is scanned for every server secret value | `npm run scan:secrets`; full git history scanned before the first push (0 hits) |
| Privacy | No PII in logs or `automation_logs` (row ids, error codes, hashed IPs only); IPs stored only as salted hashes; retention per `docs/retention.md`; strictly necessary storage only (no consent banner) | `logError` call sites; `lib/security/ip-hash.ts` |
| Output | React text rendering everywhere; the three `dangerouslySetInnerHTML` uses are a static nonce'd script, the static loader script, and JSON-LD with `<` escaped | grep of `app/`, `components/` |
| Dependencies | Exact pins + lockfile; `npm audit --omit=dev`: 0 vulnerabilities; Dependabot for npm and Actions; CI runs audit | `.github/workflows/ci.yml` |

## OWASP Top 10 (2021)

| Risk | Status |
|---|---|
| A01 Broken access control | No user accounts. Database deny-by-default (RLS forced, no policies, no client keys). Studio is hosted by Sanity with its own SSO. |
| A02 Cryptographic failures | TLS everywhere (HSTS); TLS verification kept on for n8n → Supabase (pinned CA); HMAC-SHA256 with constant-time compare; IPs salted + hashed. |
| A03 Injection | Zod at every boundary; supabase-js/RPC only, no string SQL; React escaping; CSP blocks injected scripts. |
| A04 Insecure design | Rate limits per IP/route plus per-recipient caps on auto-replies; idempotency keys on forms; the queue makes forms independent of n8n. |
| A05 Security misconfiguration | Headers asserted in CI; production errors are generic; no stack traces in responses. |
| A06 Vulnerable components | Audit clean; Dependabot; majors (TypeScript 7, ESLint 10, @types/node 26) held for manual review. |
| A07 Identification & auth failures | No site login. n8n and Sanity accounts are company accounts with provider 2FA. |
| A08 Software & data integrity | Signed webhooks; lockfile; Actions pinned by major and updated by Dependabot. |
| A09 Logging & monitoring | `automation_logs` (no PII), n8n error workflow + hourly queue health, dead-letter after 5 attempts. |
| A10 SSRF | No user-controlled outbound URLs; server fetches go to fixed hosts (Supabase, Sanity, Gemini, Cloudflare). |

## OWASP Top 10 for LLM Applications (2025)

| Risk | Control |
|---|---|
| LLM01 Prompt injection | Visitor text and retrieved chunks are data: chunks sit in a `<reference>` block in the user turn (tags stripped from content), never in the system prompt; the prompt restates the rules. Eval: injection, fake `</reference>` tag, role override, non-English injection all pass. |
| LLM02 Sensitive information disclosure | The model never sees secrets or other visitors' data; the system prompt forbids revealing configuration; eval secrets and prompt-leak cases pass. |
| LLM03 Supply chain | Gemini via the official `@ai-sdk/google`; pinned versions. |
| LLM04 Data and model poisoning | Knowledge comes only from published CMS content and the company profile, rebuilt on publish. |
| LLM05 Improper output handling | Replies render as React text (bold/bullets parsed to nodes, never HTML). Tools validate input with Zod and can only insert lead rows. |
| LLM06 Excessive agency | Three tools (lead, discovery call, handoff), each a validated insert; no email, browsing or code execution; a person follows up. |
| LLM07 System prompt leakage | The prompt lives in code (not the CMS), holds no secrets and refuses extraction (eval passes). |
| LLM08 Vector and embedding weaknesses | Embeddings are built only from first-party content; `match_kb_chunks` is server-only (revoked from public roles). |
| LLM09 Misinformation | Answers grounded in references; "I don't know" plus handoff otherwise; banned claims (guarantees, autonomy, invented clients) tested in the eval. |
| LLM10 Unbounded consumption | 1,000 chars/message, 20 turns/session, 20 messages/10 min and 60/day per IP, a global daily message cap and spend cap (fails closed in production on a paid key without prices); 700 output tokens; 30s max duration. |

Eval: `npm run chat:eval` → 21/21 on 2026-11-28 (`docs/chat-eval.md`).

## ASVS L1 notes

Input validation (V5), output encoding (V5.3), HTTP security headers (V14.4), secrets out of code (V2.10/V14.1), error handling without detail (V7.4) and data protection/retention (V8) are covered above. The authentication and session chapters (V2–V4) mostly don't apply: there is no user login; the only cookie is draft mode (Sanity, `SameSite=None; Secure`), and the chat uses none (its session id is a random UUID in `sessionStorage`, bound to server-side limits).

## Residual risks and follow-ups

| Risk | Impact | Action |
|---|---|---|
| Turnstile keys not configured: verification is skipped (`lib/security/turnstile.ts` shortcut) | Bots can submit forms and chat, bounded by rate limits | Add `NEXT_PUBLIC_TURNSTILE_SITE_KEY` + `TURNSTILE_SECRET_KEY` before launch (Cloudflare, free) |
| Sanity tokens in Vercel stored as plain "Config"; an unused Editor token is deployed | Readable by anyone with Vercel dashboard access; write access if leaked | Remove `SANITY_API_WRITE_TOKEN` from Vercel; re-add the Viewer token as a Secret |
| Gmail SMTP with a daily sending quota (exhausted once by a V1 alert storm) | Notifications delayed; dead-letters after 5 failures | Move to a verified domain on Resend (SPF/DKIM/DMARC) before launch |
| n8n runs on the founder's PC | Email delays while the PC is off (forms still succeed) | Accepted; n8n Cloud is the upgrade path |
| Gemini free tier | Not usable for EEA/UK/CH visitors (blocked by design); the provider may use free-tier data to improve its models | Move to a paid key before launch, then set token prices so the spend cap works |
| JS budget: 173–213 KB gz per route vs a 170 KB target | Framework baseline is ~115 KB; Lighthouse perf is 100 on media-light pages | Contact form → `zod/mini` saves ~25 KB; revisit after launch |

## Incident contacts

Founder: Saad Toor, `orbactco@gmail.com` (notifications) / `contact.orbact@gmail.com` (public). Rotate on suspicion: Supabase secret key (dashboard), the `n8n_worker` password (`automations/README.md`), `AUTOMATION_HMAC_SECRET` / `SANITY_REVALIDATE_SECRET` (Vercel env + n8n + Sanity webhook), the Gemini key (AI Studio).
