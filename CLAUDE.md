# CLAUDE.md — Orbact website

Project memory for agents and humans working on this repo. Read this first, then `PRODUCT.md` (product truth), `DESIGN.md` (visual system) and `PLAN.md` (milestones and risks).

## Overview

The Orbact company website: a multi-page marketing site (Home, Services, Works, About, Contact, Privacy, Terms) for an AI and robotics engineering studio. It is Apple-grade scroll storytelling on top of a fast, secure and accessible build. It has a Sanity CMS for all copy, Supabase as the system of record for enquiries and chat, a Claude-powered chatbot with RAG and lead tools, and n8n automations running on the founder's local PC. It deploys to Vercel and stays hosting-portable.

- **Copy source of truth:** `Resources/Orbact Company Profile & Brand Identity.md`. The older `Resources/company.md` is superseded.
- **Core services** (user decision 2026-11-27): Robotics & Intelligent Physical Systems, Agentic AI & AI Agents, AI Automation. Custom AI Engineering is the foundation layer under all three.
- **Phase gate:** Phases 0–1 are done (recon + these docs). Phases 2–6 run after the user approves the Phase 1 summary. Stop only for credentials, paid or irreversible actions, real ambiguity, and **any online action** (see Accounts).

## Accounts (read before any online action)

- Every online resource for Orbact lives on accounts linked to the **Orbact company Google account**, never the founder's personal account. That covers Vercel, GitHub, Supabase, Sanity, Anthropic, Cloudflare, the email provider, domains and any signup.
- **Before doing anything online** (provisioning, pushing, deploying, signing up, calling a vendor API that writes), tell the user first so they can sign in to the company account.
- Do not use claude.ai connector tools (`mcp__claude_ai_*`, e.g. the claude.ai Vercel MCP) for Orbact resources. They are tied to the personal Claude login. Use the CLIs (`vercel`, `gh`, `npx supabase`, `npx sanity`) once the user confirms they are signed in to the company account.
- State at recon (2026-11-27): the Vercel CLI is signed in as `orbact` (team "orbact's projects", **Hobby** plan) and `gh` as `orbact`. Confirm the account email with the user before the first write.

## Deployment (live since 2026-11-28)

- **Site:** https://orbact.vercel.app (Vercel project `orbact-website`, Hobby, functions in `fra1` via `vercel.json`). `orbact-website.vercel.app` 308-redirects to it. Production deploys: `vercel deploy --prod --yes` (user-approved); later previews: `vercel deploy --environment preview`. The CLI uploads the working tree: `.vercelignore` keeps `.env*` and `Resources/` out.
- **Redesign live 2026-11-29:** the white/black/#FF5C00 world (Orbact Console hero with the pick-and-place cell, inner pages in the same grammar) is in production. The retired home `facts` field was unset in Sanity and removed from the Studio schema after promotion.
- **Hidden from search until launch:** Sanity Site settings → SEO → `noindex` is on. Flip it in the Studio at launch (robots.txt already allows production).
- **Repo:** https://github.com/orbact/orbact-website (private), CI = lint/typecheck/unit/audit + Playwright smoke/axe. Vercel is not git-connected: deploy with the CLI.
- **Studio:** https://orbact.sanity.studio (project `dfuo0zr3`; CLI login `--provider vercel`). Publish webhook "Revalidate orbact.vercel.app" → `/api/revalidate` (signed with `SANITY_REVALIDATE_SECRET`, rotated 2026-11-28 in all Vercel envs + `.env.local`).
- **n8n:** the 7 `Orbact · …` workflows are V2's, polling Supabase as `n8n_worker` via the credential "Orbact Supabase V2 (n8n_worker)"; mail via "Gmail SMTP (orbactco)"; `SITE_URL` https://orbact.vercel.app.
- **Verify a deploy:** `BASE_URL=https://orbact.vercel.app npx playwright test` (29 tests) and `npm run lhci -- https://orbact.vercel.app`.
- **Before real launch:** Vercel Pro (Hobby is non-commercial), Turnstile keys, a paid Gemini key, a verified email domain, legal review of Privacy/Terms, then turn `noindex` off. See `docs/SECURITY.md` › Residual risks.

## Stack

Versions were checked against the npm registry on 2026-11-27. Pin exact versions in `package.json`; the lockfile is committed.

| Layer | Choice | Version |
|---|---|---|
| Framework | Next.js App Router, React | next 16.4.x, react 19.3.x |
| Language | TypeScript strict | whatever `create-next-app` pins for Next 16.4 (TS 7.0 is out; confirm compatibility before adopting) |
| Styling | Tailwind CSS v4 (CSS-first `@theme` tokens) | 4.3.x |
| Primitives | Radix via shadcn (only the components we use) | radix-ui 1.8, shadcn 4.23 CLI |
| Scroll / motion | GSAP + ScrollTrigger (lazy), Lenis, Motion (`motion/react`, LazyMotion) | gsap 3.15, lenis 1.3, motion 14.14 |
| 3D | **Raw WebGL2 fragment shader**, no three.js/R3F (see decisions) | — |
| Validation | Zod | 4.6.x |
| AI | Vercel AI SDK + Google provider (Gemini API, free-tier key from Google AI Studio on the company account) | ai 7.0, @ai-sdk/google, @ai-sdk/react 4.0 |
| CMS | Sanity (Studio hosted separately in `/studio`); site uses `@sanity/client` + `@sanity/preview-url-secret` + `@sanity/visual-editing` (lazy, draft mode only). `next-sanity` was dropped: it pulls the whole Studio + CLI (with high-severity audit findings) into the site's prod deps | @sanity/client 8.17 |
| Backend | Supabase Postgres + pgvector (embeddings from Gemini `gemini-embedding-001`, 768 dims) | @supabase/supabase-js 2.119 |
| Automations | n8n (local, v2.46.4) | — |
| Bot defence | Cloudflare Turnstile | @marsidev/react-turnstile 1.6 (or the plain script) |
| Command palette | cmdk | 1.1 |
| Analytics | Vercel Web Analytics (cookieless) | @vercel/analytics 2.0 |
| Testing | Playwright + axe, Lighthouse CI, Vitest for units | @playwright/test 1.65, @axe-core/playwright 4.14, lighthouse 13.6 |
| Hosting | Vercel (Fluid Compute, Node runtime; region `fra1` to sit next to an EU database) | CLI 66.6 |

Node: AI SDK 7 needs Node ≥ 22 and ESM. Local is Node 24; Vercel defaults to Node 26. The package manager is **npm** (pnpm is not installed).

## Commands

These are planned and created in Phase 2. Keep this list accurate.

```bash
npm run dev              # next dev (Turbopack)
npm run build            # next build
npm run start            # serve the production build
npm run lint             # eslint
npm run typecheck        # tsc --noEmit
npm run test             # vitest (units: validation, HMAC, rate-limit, chunker, CSP builder)
npm run test:e2e         # playwright (needs .env.local + running dev/prod server)
npm run test:a11y        # playwright + axe across all routes
npm run lhci             # lighthouse (mobile) on all routes against a prod build
npm run scan:secrets     # gitleaks over the repo + .next output, plus the client-bundle env scan
npm run db:types         # supabase gen types typescript > lib/supabase/types.ts
npm run db:push          # supabase db push --db-url "$POSTGRES_URL_NON_POOLING"
npm run kb:index         # chunk + embed the company doc and CMS content into kb_chunks
npm run chat:eval        # run the ~20 chatbot test conversations against a local server
npm --prefix studio run dev      # Sanity Studio locally
npm --prefix studio run deploy   # deploy hosted Studio (online action: ask first)
```

## Folder structure

```
app/
  (site)/                 # public pages: page.tsx (home), services/, works/, works/[slug]/, about/, contact/, privacy/, terms/
  api/
    contact/route.ts      # POST: contact + discovery-call submissions
    newsletter/route.ts   # POST subscribe; confirm/ and unsubscribe/ subroutes
    chat/route.ts         # POST: streaming chatbot
    revalidate/route.ts   # POST: Sanity webhook + n8n backstop (signature-verified)
    draft-mode/           # enable/disable for Sanity Presentation
  sitemap.ts  robots.ts  not-found.tsx  opengraph-image.tsx  layout.tsx  globals.css (tokens)
components/
  ui/                     # primitives (button, pill, card, field, accordion, dialog)
  sections/               # page sections (hero, bento, process, robotics, works-grid, faq, cta, footer)
  motion/                 # motion provider, reveal, word-reveal, pin helpers, magnetic, cursor-glow
  chat/  command/         # lazy islands
lib/
  sanity/                 # client, queries (GROQ), types, live/draft helpers
  supabase/               # server-only admin client, generated types
  ai/                     # system prompt, tools, retrieval, budget, eval cases
  security/               # csp, origin check, hmac, rate-limit, turnstile, ip-hash
  validation/             # zod schemas shared by client and server
  motion/                 # motion-level detection, lenis/gsap loaders
  i18n/                   # locale config + UI string dictionary (en only for now)
proxy.ts                  # Next 16 proxy (was middleware): nonce CSP + security headers
studio/                   # Sanity Studio app (schemas, structure, desk, presentation config)
supabase/
  migrations/             # SQL migrations (RLS on every table)
  functions/embed/        # Edge Function: gte-small embeddings
automations/              # n8n workflow JSON (credentials stripped) + README
e2e/                      # Playwright specs
scripts/                  # kb-index, secret scan, chat eval, lighthouse runner
docs/                     # SECURITY.md, migration notes, decisions, retention policy, runbooks
public/                   # static assets; images/PROVENANCE.md tracks every raster
Resources/                # inputs (company doc, logo, design refs). Gitignored: reference images are third-party
```

## Conventions

- **Every edit covers both layouts** (user rule, 2026-11-29): any change must be adapted to, and verified on, both the web layout (≥768px) and the phone layout (<768px).
  - The phone layer is described in DESIGN.md › Layout › Phones. It includes the dock, swipe rows with `SnapDots`, `MobileTabs` panels, `MobileMore` folds, and one-screen sections (≤ 800px at 390×844).
  - Check 1440/1024/768 and 390/360 (touch) before calling a change done.
- **Server components by default.** Client components are small islands (`"use client"` at the leaf). No data fetching in client components except the chat stream.
- **Rendering:** pages render per request (a consequence of nonce CSP), with CMS data cached via tagged fetch caching and revalidated by the Sanity webhook. Never call Supabase from a page render; it is only for API routes.
- **Content:** all page copy, services, works, FAQ, about, SEO metadata, nav/footer and chatbot knowledge come from Sanity. Components hold no hardcoded marketing copy. The exceptions are UI strings in `lib/i18n/en.ts` and the chatbot system prompt, which stays in code and never in the CMS.
- **Tokens only:** no raw hex, px font sizes or ad-hoc shadows in components. Add a token in `globals.css` first (see DESIGN.md §3).
- **Motion:** follow DESIGN.md §6. Animate transform/opacity only (listed exceptions aside); initialise via IntersectionObserver; respect the `data-motion` attribute; lazy-load GSAP.
- **Naming:** files kebab-case; components PascalCase; Zod schemas `xxxSchema`; server-only modules import `server-only`.
- **Comments:** only for the non-obvious *why*. Known limits get `// shortcut: <limit>, <when to upgrade>`.
- **Commits:** Conventional Commits; commit at each milestone (see PLAN.md). Never commit secrets or `Resources/Design Ideas`.

## Security rules

- **Secrets** live only in env vars. `.env*` is gitignored except `.env.example`. Dev and prod use separate keys. Keys are least-privilege: Sanity read token Viewer-only, no Sanity write token deployed, the Supabase secret key server-only, and n8n using a dedicated DB role.
- **No client-side Supabase.** The browser never gets a Supabase key. All writes go through validated server routes using the server-only secret key. RLS is enabled on every table, with no anon/authenticated policies (deny by default).
- **Every mutating route** runs, in order: method check → origin/`Sec-Fetch-Site` check → size cap → rate limit (Postgres, hashed IP + session) → honeypot → Turnstile verify → Zod parse → parameterized write (supabase-js / RPC only, no string SQL).
- **Headers:** nonce-based strict CSP (`script-src 'nonce-…' 'strict-dynamic'`, `object-src 'none'`, `base-uri 'none'`, `frame-ancestors 'none'`, plus the Sanity Studio origin only for draft-mode responses), HSTS (2y, includeSubDomains, preload-ready), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, a restrictive `Permissions-Policy`, and COOP `same-origin`. CORS is same-origin only; no `Access-Control-Allow-Origin` on any API.
- **Cookies:** `Secure; HttpOnly; SameSite=Lax` (the Sanity draft-mode cookie is `SameSite=None; Secure` as the iframe requires). The only cookies are strictly necessary ones (chat session, draft mode), so there is no consent banner.
- **n8n ↔ site** calls are signed with HMAC-SHA256 over `timestamp.body` (`X-Orbact-Signature: t=…,v1=…`), with a 5-minute window and a constant-time compare.
- **LLM:** user text and retrieved text are untrusted data. Retrieved chunks go inside delimited blocks in the user turn, never the system prompt. Tools validate their input with Zod and can only write leads/handoffs. The model never sees secrets. Input is capped (1,000 chars/message, 20 turns/session), with a rate limit per IP and per session, a daily spend cap (`CHAT_DAILY_BUDGET_USD`) and graceful degradation.
- **Logs:** no PII (emails, names, messages, raw IPs) in logs or `automation_logs`. Use row IDs and hashed identifiers. Production errors are generic.
- **Dependencies:** minimal, pinned and audited (`npm audit --omit=dev` in CI). Dependabot handles npm and GitHub Actions. Self-host fonts and scripts; the single accepted third-party script is Cloudflare Turnstile (it cannot be self-hosted or pinned with SRI; it is nonce-loaded on interaction only). This is documented in `docs/SECURITY.md`.
- **Build-output scan:** `npm run scan:secrets` runs gitleaks on the repo and `.next/`, and asserts that no server-only env var *value* appears in `.next/static`.
- **Reviews:** before launch, review against OWASP Top 10, ASVS L1 and OWASP LLM Top 10, and record the results in `docs/SECURITY.md`. Never claim "unhackable".

## Environment variables (names only)

| Name | Scope | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | public | Canonical origin (preview uses `VERCEL_URL` fallback) |
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | public | Sanity project |
| `NEXT_PUBLIC_SANITY_DATASET` | public | `production` |
| `NEXT_PUBLIC_SANITY_API_VERSION` | public | Pinned API date |
| `NEXT_PUBLIC_SANITY_STUDIO_URL` | public | Hosted Studio origin (Presentation + CSP frame-ancestors) |
| `SANITY_API_READ_TOKEN` | server | Viewer token for draft mode only |
| `SANITY_REVALIDATE_SECRET` | server | Sanity webhook signature secret |
| `SUPABASE_URL` | server | Project URL |
| `SUPABASE_SECRET_KEY` | server | Server-only secret key (service role). Never `NEXT_PUBLIC_` |
| `POSTGRES_URL_NON_POOLING` | local/CI | Migrations only (`db:push`) |
| `SUPABASE_ACCESS_TOKEN` | local | CLI auth for Edge Function deploy and type gen. Never in Vercel |
| `GOOGLE_GENERATIVE_AI_API_KEY` | server | Gemini API (chat + embeddings + image generation scripts) |
| `CHAT_MODEL` | server | Gemini chat model ID. Default `gemini-3-flash-preview`. The newest Flash models (3.5/3.8) answer 503 "high demand" on the free tier, and 2.5 Flash is closed to new keys (checked 2026-11-28) |
| `CHAT_FALLBACK_MODEL` | server | Used on 429/503 from the primary. Default `gemini-3.1-flash-lite` |
| `EMBEDDING_MODEL` | server | Default `gemini-embedding-001` with output dimensionality 768 |
| `CHAT_DAILY_BUDGET_USD` | server | Daily spend cap for the chatbot, computed from token usage (default 2) |
| `NOTIFY_EMAIL` | n8n | `orbactco@gmail.com`: where notifications and digests go (not public) |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | public | Turnstile widget (dev uses Cloudflare test keys) |
| `TURNSTILE_SECRET_KEY` | server | Turnstile verification |
| `AUTOMATION_HMAC_SECRET` | server + n8n | Signs n8n → site calls (and site → n8n if a tunnel is ever added) |
| `IP_HASH_SALT` | server | Salt for hashing IPs in rate limits (no raw IPs stored) |
| `N8N_API_KEY` | local (`.env.tools.local`) | Importing/exporting workflows. Never in Vercel |
| `N8N_BASE_URL` | local (`.env.tools.local`) | `http://127.0.0.1:5680` (the user's instance; also reachable through a temporary trycloudflare tunnel whose URL changes on restart, so never depend on it) |

Local-only tool secrets live in `.env.tools.local` (gitignored), loaded by scripts with `node --env-file=.env.tools.local`. `.env.local` is owned by `vercel env pull` and gets overwritten, so put nothing hand-written there.

Marketplace integrations may inject differently named variables. Map them in `lib/env.ts` (Zod-validated at boot) rather than renaming throughout the code.

## Tools used and why

| Tool | Used for | Status |
|---|---|---|
| Skill `impeccable` | Product context (PRODUCT.md), direction contract, finish review, `impeccable-documenter` to reconcile DESIGN.md after build | Used in Phase 1; again in 3 and 5 |
| Skill `emil-design-eng` | Motion system: easing/duration tokens, no animation on keyboard UI, press feedback | Used in Phase 1 |
| Skills `design-taste-frontend`, `ui-ux-pro-max`, `ui-styling`, `better-interface`, `ecc:make-interfaces-feel-better`, `hallmark` | Build-time craft passes and anti-template checks on sections | Planned for Phases 3/5 |
| Skill `ponytail` | Smallest-complete-change discipline (session mode) | Active |
| Skill `vercel:marketplace` | Confirmed that Supabase and Sanity are native Vercel Marketplace integrations (auto env vars) | Used (read-only discovery) |
| Skill `claude-api` | Current model IDs and pricing, thinking/effort rules for the chatbot | Used |
| Skill `browse` (gstack, headless `$B`) | Studied refero.design (login-gated beyond the style taxonomy) | Used |
| MCP `inspo` | Category reference study (bento, light grotesk consensus, hero and spacing guidance) | Used |
| MCP `unsplash` | Licensed stand-in hardware imagery | Planned (Phase 3) |
| CLIs `vercel`, `gh`, `npx supabase`, `npx sanity`, `n8n` | Provisioning, deploy, migrations, Studio, workflows | Planned. Online actions are asked first |
| MCPs to add in Phase 2 (vetted: official publisher, no install scripts, minimal scopes; project-scoped `.mcp.json`) | Context7 (live library docs), Playwright MCP (microsoft), Next.js DevTools MCP (vercel), Supabase MCP (official, `--read-only --project-ref`), Sanity MCP (official), n8n's built-in instance MCP | Planned. May need a session restart to load |
| MCP `mobbin` | Reference screens | **Not used:** requires a paid plan |
| Refero MCP | Reference screens | **Not used:** requires a paid plan |
| MCP `fontpool` | Font discovery | **Not available** in this environment. Fonts were chosen from OFL families via `next/font` |
| Skills `figma:*` | Figma file work | Not used: no Figma source exists; designs are built in code |
| Skill `reverse-engineer-anything` | — | Not needed: the references are clear and we extract principles only |
| Skill `graphify` | Codebase knowledge graph | Optional after Phase 3, for handover |

## Key decisions (with rationale)

1. **Robotics is a core service** (user decision): this follows the newer company doc. Copy stays safety-first and claims no delivered robotics projects.
2. **Sanity over Payload.**
   - *Editing UX:* Sanity Studio plus the Presentation tool (click-to-edit live preview) suits a non-technical founder.
   - *Security surface:* there is no admin panel or auth stack on our domain, because Studio is hosted by Sanity.
   - *Cost:* the free plan covers 20 seats.
   - *Portability:* content exports as NDJSON (`sanity dataset export`); this is documented in `docs/migration.md`.
   - *Trade-offs:* the free plan has 2 roles only and a public dataset. That's acceptable because a sole editor is an Administrator, published content is public anyway, and drafts aren't publicly readable. SSO is via Google/GitHub login with 2FA enforced at the identity provider; SAML is Enterprise-only. Least-privilege roles (Editor/Contributor) need the Growth plan, so upgrade when a second editor joins. Payload would add self-hosted admin auth (2FA via plugin), a larger attack surface sharing a database with lead PII, and heavier serverless cold starts.
3. **Nonce CSP means per-request rendering.** Next.js cannot attach nonces to statically prerendered HTML. We keep the requested nonce CSP and render pages per request, while all CMS data is cached (tagged) and revalidated on publish, so the render cost stays small. The alternative (hash/SRI CSP with static pages) is recorded in `docs/decisions.md` if TTFB becomes a problem.
4. **No three.js/R3F.** The single WebGL scene is a full-screen fragment shader. Raw WebGL2 is about 6KB versus about 190KB gzip for three + R3F, which protects the 170KB budget and LCP.
5. **Motion is used narrowly:** springs and presence in lazy islands only. GSAP handles scroll; CSS handles most UI. Page transitions use the native View Transitions API (0KB).
6. **Chatbot on Gemini via `@ai-sdk/google`** (user decision 2026-11-27: no Anthropic key; use Gemini and free services). AI Gateway was tested first, but it requires a credit card on file to unlock its free credits, so the free Google AI Studio key is used instead. The privacy policy discloses that chat text is processed by Google's Gemini API. Moving to AI Gateway later is a one-line provider swap.
7. **Embeddings via Gemini `gemini-embedding-001`** (768 dims, same key). No Edge Function to deploy, so no Supabase CLI login is needed.
14. **`cacheComponents` is off.** Partial Prerendering is incompatible with nonce CSP (Next 16.4 CSP guide). CMS reads use `fetch` caching with tags (`cache: 'force-cache'`, `next.tags`) and are revalidated on publish.
15. **CSP `style-src` allows `'unsafe-inline'`.** `next/image`, Radix and React style props emit style attributes. `script-src` stays strictly nonce + `'strict-dynamic'`.
16. **Media-rich design** (user requirement 2026-11-27): real imagery, looping video, scroll scenes and interactive elements on every page, never dull stock. Sources, in order: AI-generated (Gemini image) for project visuals, free-licence stock (Unsplash/Pexels/Mixkit) for hardware and tech, and in-code visuals (WebGL, SVG, synthetic UI). Every raster and video is logged in `public/images/PROVENANCE.md` / `public/media/PROVENANCE.md`.
8. **n8n connection: outbound polling, nothing exposed.** n8n on the local PC polls Supabase through a least-privilege Postgres role that can only execute queue RPCs (`claim_jobs`, `complete_job`, `fail_job`, `lead_digest`, …). Rows are claimed with `FOR UPDATE SKIP LOCKED`, so processing is idempotent; failures retry with backoff and land in a dead-letter state plus `automation_logs` after 5 attempts. The form always succeeds without n8n. Sanity publishes hit the site's `/api/revalidate` directly, and n8n runs a backstop sweep that calls it with HMAC. An optional Cloudflare Tunnel (instant processing) needs the user's approval because it exposes the local service.
9. **Rate limiting and spend tracking live in Postgres** (no Redis vendor), using a `rate_limits` table plus an atomic function. IPs are stored only as salted hashes.
10. **Analytics:** Vercel Web Analytics (cookieless, first-party script). Plausible or Umami are the portable alternatives (see `docs/migration.md`).
11. **i18n-ready without a `[locale]` segment yet.** Config and a UI dictionary live in `lib/i18n`, CMS schemas carry a `language` field compatible with Sanity's document-internationalization plugin, and `<html lang>` comes from config. Moving to `app/[locale]` is documented.
12. **Supabase and Sanity are provisioned through the Vercel Marketplace** (native integrations inject env vars), on the free plans, with the Supabase region in the EU (Frankfurt) for GDPR. This needs the user's sign-in to the company account first.
13. **Fonts:** Mona Sans (variable width + weight) and Martian Mono, both OFL and self-hosted via `next/font`. Overused template faces were deliberately avoided.

## Company facts (from the user, 2026-11-27)

- **Founder:** Saad Toor (handle `saadtoorx`), named on the About page.
- **Public contact email:** `contact.orbact@gmail.com`. **Notifications/digests go to:** `orbactco@gmail.com`.
- **Socials:** LinkedIn `orbact` (https://www.linkedin.com/company/orbact), GitHub `orbact` (https://github.com/orbact), Instagram `orbactai`, Facebook `orbactai`, X `orbactai`.
- **Domain:** `orbact.com` is owned but not used yet. Hosting is the free Vercel domain for now.
- **Works:** the user will supply real project names and details. Visuals for them are AI-generated. Until then, Works shows labelled concept entries.
- **n8n:** the user's instance runs at `http://127.0.0.1:5680`. 41 older workflows were backed up to `D:\Work\Orbact\n8n-backup-2026-11-27` before any change. 12 of them are active (Scheduler, Vapi Receptionist, WhatsApp Bot, Intake Agent) and must not be touched without asking. Existing n8n credentials can be reused: Gmail OAuth2, Google Gemini, Telegram.

## Content and claims rules

- Never invent clients, testimonials, metrics, logos, awards or trust badges. Seeded Works are labelled **Concept**, **Sample** or **Orbact build** on the card and the page. "Orbact build" is only for real systems Orbact built itself (never client work); its case study lists only documented facts and may leave sections empty.
- No guaranteed savings, no "fully autonomous", no "replaces humans". Always emphasise supervised autonomy, and say results are measured per project.
- List tools as "tools we work with". Show tool names as text, never vendor logos.
- Placeholders that need real content are marked `TODO(content)` in the CMS and are not published.

## Never do

- Never commit secrets, `.env*` (except `.env.example`), or `Resources/Design Ideas/*`.
- Never act online (create, provision, push, deploy, sign up, write to a vendor API) without telling the user first, or on any account other than the Orbact company account. Never use `mcp__claude_ai_*` connectors for Orbact resources.
- Never enable paid plans, deploy to production, buy domains, or expose the local machine (tunnels) without explicit approval.
- Never put a Supabase key in client code, or use `NEXT_PUBLIC_` for any secret.
- Never put the chatbot system prompt or secrets in the CMS or the client bundle.
- Never log PII.
- Never animate width/height/top/left/box-shadow/filter (DESIGN.md §6 lists the only exceptions). Never animate keyboard-initiated UI.
- Never copy the references' text, brand, logos or assets.
- Never call something done without evidence from running it.
