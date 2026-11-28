# Product

<!-- impeccable:product-schema 1 -->

> Source: the 2026-11-27 brief plus `Resources/Orbact Company Profile & Brand Identity.md` (source of truth for copy and claims).
> Items marked *(inferred)* come from the brief, not from an interview. They are confirmed or corrected at the Phase 1 approval gate.

## Platform

web

## Stack

User-specified: Next.js App Router, TypeScript strict, Tailwind, Radix/shadcn primitives, GSAP ScrollTrigger + Lenis, Motion, Zod, Vercel AI SDK, Sanity (chosen over Payload), Supabase, n8n, Vercel. Deviations and their reasons live in `CLAUDE.md` under Key decisions.

## Users

- **Primary:** owners and operations leads at small and mid-sized businesses in the US and Europe (marketing agencies, startups and SaaS, e-commerce, real estate, coaches and professional services). They are weighing whether a process can be automated or handed to an agent. They have seen AI hype and want signs of engineering judgment. *(inferred from doc §5)*
- **Secondary:** technical evaluators (CTOs, engineers) checking stack depth; manufacturing, logistics, hardware startups and labs exploring robotics, computer vision and embedded work.
- **Job on the site:** understand what Orbact builds, judge whether it is credible, then start a conversation through the contact form, a discovery-call request or the chatbot.

## Product Purpose

The website is Orbact's storefront and its first sales conversation. It explains three connected services and one operating rule (supervised autonomy), shows how Orbact works, and captures enquiries reliably.

Success means:

- Every enquiry lands in the database, even when downstream automation is offline.
- A visitor can name the three services and the supervised-autonomy stance after one visit.
- Qualified discovery-call requests reach the founder.

## Positioning

Software and hardware under one roof. AI Automation keeps information moving between tools, Agentic AI reasons and decides on top of that flow, and Robotics carries decisions into the physical world. All three are designed as one system by an electrical-engineering founder, with people in charge of the important decisions.

## Operating Context

- Founder-led, AI-assisted: one founder owns strategy, architecture and delivery; internal AI agents assist and never replace accountability.
- Software projects are delivered remotely. Robotics projects combine remote engineering, documented hardware builds, simulation, and on-site or partner-supported deployment.
- The founder edits all site content in Sanity, usually alone. Editing must be possible without touching code.
- Leads are processed by n8n on the founder's local PC, which is not always on.

## Capabilities and Constraints

- **Core services** (user decision, 2026-11-27): Robotics & Intelligent Physical Systems; Agentic AI & AI Agents; AI Automation. Custom AI Engineering (AI development) is the foundation layer underneath all three, per doc §1.
- **Robotics copy** is safety-first. It may describe capabilities and process; it must not claim delivered robotics projects, clients or deployments that do not exist.
- **Claims:** no guaranteed savings, no "fully autonomous", no "replaces humans". Results are measured per project, never assumed.
- **Chatbot:** says it is an AI, makes no commitments on pricing, timelines or guarantees, and hands sensitive requests to a human.
- **Undecided:** domain name, transactional email provider, the founder's public profile (name, photo, links), real project imagery.

## Brand Commitments

- Name **Orbact**. Primary tagline *Intelligence. Engineered.* Positioning line *From Artificial Intelligence to Real-World Impact.*
- Logo: open-ring mark, `Resources/Logo/BonW.png` (black on white) and `WonB.png` (white on transparent).
- Colors (user decision 2026-11-28, replacing the rose/mint palette): White #FFFFFF, Black #000000, Neon Orange #FF5C00 as the single accent, plus greys. Theme: techy robotics and AI, light base with black instrument panels. Inspiration: Apple (typography, spacing, polish), Clay (editorial art direction), Raycast (technical UI, micro-interactions).
- Voice: clear rather than jargon-heavy, confident without exaggeration, technical enough for engineers and plain enough for owners, always tied to practical outcomes.
- Imagery: real hardware, circuit detail, sensor views, clean product-style renders. Never humanoid-robot stock, glowing brains or sci-fi tropes.
- Tools are listed as "tools we work with", never as certifications or partnerships.

## Evidence on Hand

- Company profile doc (copy source): `Resources/Orbact Company Profile & Brand Identity.md`. An older profile, `Resources/company.md`, is superseded where they conflict.
- Logo PNGs (raster only; an SVG will be traced from them).
- **None yet:** client case studies, testimonials, metrics, client logos, awards, trust badges, team photos, real hardware photography. Works ship as clearly labelled concept/sample entries. Nothing on the site may imply proof that does not exist.

## Product Principles

1. **Proof over promise.** Show how the work is engineered (process, architecture, safety) instead of claiming outcomes we cannot evidence.
2. **Supervised autonomy is visible.** Wherever automation acts, the human checkpoint is shown, not buried.
3. **One system, three layers.** Present the services as layers that connect, not as a menu of unrelated offers.
4. **Engineered calm.** Craft shows in precision and restraint; motion explains, never decorates for its own sake.
5. **Every conversation lands.** Capturing an enquiry never depends on a third-party service being up.

## Accessibility & Inclusion

WCAG 2.2 AA. Full keyboard use, visible focus, reduced-motion support plus a site-level pause control, usable from 360px wide. EU visitors are a target market: GDPR-aware, cookieless analytics, no consent banner unless non-essential cookies are introduced.
