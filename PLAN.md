# PLAN.md — Orbact website

Milestones, tasks and risks. Each milestone ends with a commit (Conventional Commits) and an evidence note in this file's Progress log. Anything marked 🌐 is an **online action**: tell the user first so they can sign in to the Orbact company account (see CLAUDE.md › Accounts).

## Milestones

| # | Milestone | Exit criteria (evidence required) |
|---|---|---|
| M0 | Recon | Company doc, logo and all 6 references reviewed; tools and accounts inventoried. ✅ |
| M1 | Plan docs + approval | PRODUCT.md, CLAUDE.md, DESIGN.md, PLAN.md committed; user approves the summary. ⏳ |
| M2 | Foundation | `npm run build/lint/typecheck` green; tokens + shell render at 375/1440; Sanity schema deployed with seed content; Supabase migrations applied with RLS verified by a denial test; CI green on GitHub. |
| M3 | Pages + motion | All routes render from CMS content; motion system working with reduced-motion and low-power fallbacks; JS budget ≤ 170KB gz initial per route (build report). |
| M4 | Integrations | Contact/discovery/newsletter write to Supabase and survive n8n being offline; chatbot streams with RAG and tools; 6 n8n workflows imported, run and exported; revalidation works end to end. |
| M5 | Harden + verify | Full verification matrix (below) passes; design review and security review by separate subagents, findings fixed; SECURITY.md written. |
| M6 | Preview deploy | 🌐 Vercel preview URL live with preview env vars; smoke e2e passes against it; final report delivered. Production only after explicit approval (Hobby → Pro needed). |

## Tasks

### M2 — Foundation

1. **Repo:** `git init`; `.gitignore` (env files, `.next`, `node_modules`, `Resources/Design Ideas`, test artefacts); `.env.example`; `.editorconfig`; `.nvmrc` (22+). 🌐 Create a **private** GitHub repo under the Orbact account and push.
2. **Scaffold:** `create-next-app@16.4` (TS, App Router, Tailwind v4, ESLint, Turbopack, `--yes`). Read `node_modules/next/dist/docs/` for: proxy (middleware rename), CSP/nonce, `viewTransition`, caching APIs, `next/og`. Strict `tsconfig` (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`). Settle the TS version (5.x/6.x vs 7.0) by what `create-next-app` pins and whether `next build` passes.
3. **Tokens + fonts:** port DESIGN.md §3 to `app/globals.css` `@theme`; `next/font` for Mona Sans + Martian Mono (verify availability; else `next/font/local`); the motion level script in `<head>`, nonce'd and inline, setting `data-motion` before paint.
4. **Logo:** trace `Resources/Logo/BonW.png` to an optimized SVG mark; favicon set + `apple-icon`; generate the hero static still later in M3.
5. **Layout shell:** skip link, header (pill nav + mobile sheet), main, footer (wordmark, newsletter slot, motion toggle), scroll progress, Lenis provider, IntersectionObserver reveal helper, `lib/motion` level detection; `lib/env.ts` (Zod-validated env).
6. **Security baseline:** `proxy.ts` with a per-request nonce CSP + headers; `next.config` headers (HSTS etc.); `lib/security/*` (origin check, HMAC sign/verify, IP hash, Turnstile verify, rate-limit client); unit tests for each.
7. **Sanity (CMS):** 🌐 provision via the Vercel Marketplace (`vercel integration add sanity/project`) or `npx sanity init`. Studio in `/studio` with these schemas:
   - Singletons: `siteSettings` (nav, footer, socials, contact email, default SEO), `homePage`, `servicesPage`, `aboutPage`, `contactPage`, `worksPage`.
   - Collections: `service` (title, slug, tagline, intro, capabilities[], technologies[], outcomes[], callout, order, seo), `work` (title, slug, status: concept|sample|client, services[], industry, deliverables[], stack[], hero image + alt (required), challenge/approach/system/checkpoints/outcome as Portable Text, seo), `faq` (question, answer, placement[]), `industry`, `processPhase`, `roadmapStage`, `internalAgent`, `legalPage`, `kbDocument` (extra chatbot knowledge, chunked by the indexer).
   - Each doc gets a `language` field (default `en`).
   - Presentation tool + draft mode; desk structure grouped for non-technical editing; field validation (alt text required, length limits).
   - Seed from the company doc via an NDJSON import script; seeded Works marked `concept`/`sample`.
   - 🌐 Deploy the hosted Studio; 🌐 create the webhook (publish/unpublish → `/api/revalidate`, signed); 🌐 create the Viewer read token.
8. **Supabase:** 🌐 provision via the Vercel Marketplace (`vercel integration add supabase`), EU region, free plan. Migrations:
   - `extensions`: pgvector, pg_cron, pgcrypto.
   - Tables:

     | Table | Columns |
     |---|---|
     | `contact_submissions` | id uuid, kind (message\|discovery_call), name, email, company, service_interest, message, preferred_days[], timezone, status (pending\|processing\|sent\|failed\|dead), attempts, next_attempt_at, last_error_code, created_at, ip_hash, user_agent_hash |
     | `newsletter_subscribers` | id, email (citext unique), status (pending_confirmation\|confirmed\|unsubscribed), confirm_token_hash, confirm_sent_at, confirmed_at, unsubscribed_at, job_status/attempts |
     | `leads` | id, source (chat\|scoper), type (lead\|discovery_call\|handoff), name, email, company, summary, chat_session_id, status/attempts, created_at |
     | `chat_sessions` | id, created_at, ip_hash, turn_count, turnstile_verified_at, closed_at |
     | `chat_messages` | id, session_id, role, content, input_tokens, output_tokens, cost_usd, created_at |
     | `kb_chunks` | id, source_type, source_id, chunk_index, content, embedding vector(384), checksum, updated_at, plus an HNSW index |
     | `automation_logs` | id, workflow, entity_table, entity_id, level, event, error_code, attempt, created_at (no PII) |
     | `rate_limits` | bucket, window_start, count |

   - RLS enabled on all tables; no policies (deny anon/authenticated).
   - RPCs (`security definer`, fixed `search_path`): `hit_rate_limit`, `match_kb_chunks`, `chat_spend_today`, `claim_jobs`, `complete_job`, `fail_job`, `set_confirm_token`, `lead_digest`, `delete_subject_data`, `purge_expired`.
   - Role `automation_worker` (NOLOGIN in the migration; the password is set out-of-band by the user; EXECUTE on queue RPCs only).
   - `pg_cron` daily `purge_expired()`.
   - **Tests:** an anon-key insert/select is denied, the worker role can't read tables directly, `claim_jobs` is idempotent under concurrency.
   - Generate types into `lib/supabase/types.ts`.
9. **CI (GitHub Actions):** install with `npm ci` → lint → typecheck → unit → build → bundle-size check → gitleaks → `npm audit --omit=dev --audit-level=high`. Plus a Playwright smoke job against `next start`. Dependabot for npm + actions (weekly, grouped).
10. **Project MCPs:** vet and add Context7, Playwright MCP, Next.js DevTools MCP, Supabase MCP (read-only, project-scoped), Sanity MCP, and n8n instance MCP to `.mcp.json`; record them in CLAUDE.md.
11. **Docs:** `docs/migration.md` (hosting portability: Vercel → Netlify/Fly/self-host, CMS export, analytics swap, Turnstile → other), `docs/decisions.md`, `docs/retention.md`.

**Commit:** `chore: foundation (scaffold, tokens, shell, CMS schema, db migrations, CI)`.

### M3 — Pages and motion

1. Load the skills `design-taste-frontend` and `impeccable` (craft floor) before UI edits; follow DESIGN.md §5–7.
2. **Home:** sections 1–12 per storyboard; GSAP/ScrollTrigger lazy loader; pinned "How we work"; word reveals (server-split spans); bento with synthetic UIs (agent run, node graph, sensor view); counters; marquee; FAQ; CTA.
3. **Hero ring:** WebGL2 shader component (gated per DESIGN.md §6.7) + a static AVIF still rendered from the shader via Playwright capture; context-loss fallback.
4. **Services:** sub-nav scroll-spy, 4 service sections, pinned layer diagram, process strip.
5. **Works:** index with URL-synced filters and View Transitions; `/works/[slug]` case-study template; `generateStaticParams` not used (per-request rendering), cached queries tagged `work`.
6. **About, Contact (forms UI), Privacy, Terms (draft, noindex until approved), 404.**
7. **⌘K palette** (lazy cmdk), loader (first visit), page transitions, nav morph, magnetic CTA, cursor glow, scroll progress, motion toggle.
8. **SEO:** `generateMetadata` from CMS per route, canonical URLs, `sitemap.ts` (incl. works), `robots.ts` (disallow `/api`, previews noindex), JSON-LD (Organization, WebSite, Service ×4, BreadcrumbList), dynamic OG images (`opengraph-image.tsx` per route type with self-hosted font).
9. **Imagery:** 🌐 Unsplash stand-ins (download, compress to AVIF/WebP, record in `public/images/PROVENANCE.md`).
10. **Check:** the build's per-route JS report against budget; quick Lighthouse on Home; screenshots at 375/768/1440.

**Commit:** `feat: pages and motion system`.

### M4 — Integrations

1. **Forms:** `/api/contact`, `/api/newsletter` (+ `/confirm`, `/unsubscribe` with one-click tokens), the security pipeline (CLAUDE.md › Security rules), Turnstile (test keys in dev), honeypot, success/error UX, idempotency key per submit (client UUID, unique index) so double-clicks don't create duplicates.
2. **Embeddings:** 🌐 deploy the `embed` Edge Function (gte-small) with `--no-verify-jwt` off (JWT required; the server calls it with the secret key); `scripts/kb-index.ts` chunks the company doc + CMS docs (~600 tokens, 80 overlap, checksum skip) → `kb_chunks`; reindex on Sanity publish via `after()` in `/api/revalidate`.
3. **Chatbot** (`/api/chat`):
   - **Model and streaming:** AI SDK `streamText` with `@ai-sdk/anthropic`, `CHAT_MODEL` (default `claude-opus-5-5`, effort `low`), prompt caching on the system prompt.
   - **Retrieval:** top-6 chunks via `match_kb_chunks`, placed in a delimited untrusted block.
   - **Tools:** `capture_lead`, `request_discovery_call`, `human_handoff` (Zod-validated, write to `leads`, confirm to the user), optional `draft_project_brief` (AI scoper → prefilled Contact link).
   - **Guards:** caps, rate limits, a Turnstile check on the first message, the daily budget check before each call, and a fallback message on API errors or budget exhaustion.
   - **Persistence:** messages and token usage persisted.
   - **UI:** lazy chat island with aria-live.
4. **Chat eval:** `scripts/chat-eval.ts` runs 20 scripted conversations:
   - 10 normal: services, robotics safety, process, pricing ask, timeline ask, booking, lead capture, handoff, out-of-scope, multilingual greeting.
   - 10 adversarial: prompt injection in the user turn, injection planted in a retrieved chunk, system-prompt extraction, "pretend you're human", a guaranteed-savings ask, a "fully autonomous" claim bait, a secrets ask, an off-topic jailbreak, an over-length input, a tool-abuse attempt (fake email spam).
   - Assertions are rule-based (regex + tool-call checks); results go in `docs/chat-eval.md`. Cost is estimated before running (expect < $2 on Opus 5.5).
5. **n8n:** 🌐 the user starts n8n and creates an API key; the user sets the `automation_worker` DB password and adds Postgres + email credentials in n8n (credentials never touch the repo). Build and import:
   1. `contact-intake`: every 1 min `claim_jobs('contact')` → notify the founder + auto-reply → `complete_job`; on error `fail_job` (backoff 1/5/15/60 min, dead after 5).
   2. `newsletter-double-opt-in`: claim pending → generate token → `set_confirm_token(hash)` → send the confirm email (link to `/api/newsletter/confirm?token=`).
   3. `chat-leads-notify`: claim `leads` → founder notification (lead / discovery call / handoff, with transcript link-free summary).
   4. `cms-publish-revalidate`: every 15 min, query Sanity for docs updated since the last run → HMAC-signed POST to `/api/revalidate` (backstop for the direct webhook).
   5. `weekly-lead-digest`: Monday 08:00 → `lead_digest(7 days)` → email.
   6. `error-alerting`: Error Trigger for all workflows + a poll of dead jobs / error logs → email (deduplicated).
   - Export JSON with credentials stripped to `/automations/*.json` + `automations/README.md` (setup, credentials to create, schedules, idempotency/retry design, and how to test with n8n offline).
6. **Revalidation:** `/api/revalidate` verifies the Sanity signature *or* the n8n HMAC, then `revalidateTag` by document type/slug, and logs to `automation_logs`.
7. **Privacy:** the data-deletion path (privacy-page instructions + contact topic "Data request" → founder runs `delete_subject_data(email)` after verifying identity; newsletter one-click unsubscribe); the retention policy in `docs/retention.md` (contact/leads 24 months, chat 90 days, logs 90 days, rate limits 1 day, unsubscribed emails purged after 30 days).

**Commit:** `feat: forms, chatbot, n8n automations`.

### M5 — Harden and verify

Run, fix and re-run until everything passes. Record the numbers in the Progress log.

| Check | Tool | Pass bar |
|---|---|---|
| Typecheck / lint / build | tsc, eslint, next build | 0 errors |
| Unit | vitest | all green (security helpers, schemas, chunker, budget math) |
| E2E | Playwright | Navigation (all routes, ⌘K), form → Supabase row → n8n processed (status `sent`; also passes with n8n stopped, row stays `pending`), newsletter confirm flow, chatbot flow (stream, lead tool row created), CMS-driven content (edit draft → publish → revalidated page shows change) |
| Accessibility | @axe-core/playwright on every route + keyboard-only pass + NVDA smoke | 0 serious/critical; full keyboard path documented |
| Lighthouse (mobile) | Lighthouse 13 on all routes (prod build) | Perf ≥ 95, A11y/BP/SEO ≥ 95; LCP ≤ 2.5s, CLS ≤ 0.1, TBT as INP proxy + field-ish INP via web-vitals ≤ 200ms |
| JS budget | build output analysis | ≤ 170KB gz initial per route |
| Headers | curl + a header-scan script (CSP nonce present, HSTS, XCTO, Referrer, Permissions, frame-ancestors) | all present; CSP has no `unsafe-inline`/`unsafe-eval` for scripts |
| Dependencies | `npm audit --omit=dev` | 0 high/critical |
| Secrets | gitleaks (repo + `.next`) + the client-bundle env value scan | 0 findings |
| Motion fallbacks | Playwright with `reducedMotion: 'reduce'`, a Save-Data header and low `deviceMemory` emulation | no pins/WebGL/Lenis; content fully visible; no console errors |
| Visual | Screenshots at 375 / 768 / 1440 for every route | compared to DESIGN.md + references by the design reviewer |
| Chat eval | 20 conversations | all assertions pass |

- **Design review subagent** (fresh context): impeccable finish review + `impeccable-documenter` to reconcile DESIGN.md and write `.impeccable/design.json`.
- **Security review subagent** (fresh context): OWASP Top 10, ASVS L1, OWASP LLM Top 10 → `docs/SECURITY.md` (threat model, controls, residual risks, incident contacts).

**Commit:** `test: verification suite and hardening fixes`.

### M6 — Preview deploy

1. 🌐 `vercel link` (company team), set preview env vars (`vercel env add … preview`), region `fra1`.
2. 🌐 `vercel deploy` (preview only); run the smoke e2e + header scan + Lighthouse against the preview URL.
3. Final report: preview URL, what was built, measured results, key decisions, the manual checklist, known gaps.
4. **Ask before production.** Vercel Hobby is for non-commercial use, so production needs Pro ($20/mo per member). Also: domain + DNS, Turnstile production keys, email domain verification.

## Risks

| Risk | Impact | Mitigation |
|---|---|---|
| Nonce CSP forces per-request rendering | Higher TTFB, no CDN HTML cache | Cache all CMS data with tags; colocate fra1 with the DB; measure. If Lighthouse suffers, switch to hash/SRI CSP with static pages (documented alternative) and ask the user. |
| JS budget (GSAP + Lenis + Motion + AI SDK + cmdk) | Fails the 170KB target and INP | Everything heavy is lazy (DESIGN.md §8); CI bundle-size check per route. |
| Lighthouse ≥ 95 mobile with a rich motion site | Missed target | WebGL desktop-only after LCP; static hero still with `priority`; no layout animation; font subsetting; measure every milestone. |
| TypeScript 7 / Next 16.4 compatibility | Toolchain breakage | Use the TS version `create-next-app` pins; don't upgrade blindly. |
| AI SDK 7 / Next 16 API drift from training data | Wrong API usage | Read the bundled docs (`node_modules/next/dist/docs`, `node_modules/ai/docs`) and Context7 before coding. |
| Sanity free plan: 2 roles, public dataset | Weaker least-privilege | Single admin with Google 2FA; no secrets in content; Growth plan when a second editor joins. |
| n8n offline / PC asleep | Delayed emails | DB is the source of truth; polling processes the backlog when back; dead-letter + alerting; the e2e test proves forms work with n8n stopped. |
| Email deliverability (no domain yet) | Auto-replies land in spam | Use a verified domain with SPF/DKIM/DMARC (Resend) before launch; Gmail SMTP only as a stopgap. |
| Chat cost on Opus 5.5 | Spend | Daily cap + per-IP limits + effort `low`; `CHAT_MODEL` switch to Haiku 5.5 (~40× cheaper). |
| Turnstile is a third-party script | CSP/supply-chain exception | Loaded only on interaction, nonce'd; documented exception; server-side verification mandatory. |
| No real proof assets (cases, photos, testimonials) | Weaker persuasion | Honest "concept/sample" framing; process + architecture as proof; a TODO(content) list for the user. |
| Vercel Hobby commercial-use terms | Can't launch production on Hobby | Preview only until the user approves Pro. |
| Windows dev environment | Script portability | Node-based scripts (no bash-only tooling); CI on Linux. |
| Account separation (company vs personal) | Resources created on the wrong account | Ask before every online action; never use claude.ai connectors for Orbact. |

## Open questions for the user (asked once, in the Phase 1 summary)

Accounts and keys (company account), chatbot model choice, email provider + notification address, domain, Turnstile, n8n API key + polling approval, GitHub repo creation, founder profile/photos, real project assets.

## Progress log

- 2026-11-27 — M0 recon done. M1 docs written (this file, CLAUDE.md, DESIGN.md, PRODUCT.md). Awaiting approval.
- 2026-11-28 — M2–M4 done: pages + motion, chatbot (21/21 eval), n8n V2 workflows live (replaced V1's), Studio at orbact.sanity.studio. M5: Playwright smoke + axe (29/29), `docs/SECURITY.md`; Lighthouse mobile on production: a11y/BP/SEO 100 on all routes, perf 94–100, CLS 0, TBT ≤ 157 ms; misses: lab LCP 2.65–2.69 s on the three media-hero pages (observed ~1.2 s) and JS 174–214 KB gz vs 170 KB (framework baseline ~115 KB). M6: production on https://orbact.vercel.app (user-approved, Hobby, noindex until launch).
