# DESIGN.md — Orbact

> **Status:** pre-build spec, written in Phase 1 at the user's request. After the build, Phase 5 reconciles it against the shipped site using the `impeccable-documenter` agent, which also writes `.impeccable/design.json`. If this file and the shipped code disagree after that, the code wins and this file gets updated.
> Product truth lives in `PRODUCT.md`. Engineering rules live in `CLAUDE.md`.

---

## 1. Direction contract

**THESIS.** The open ring in the Orbact logo is the whole idea. A loop of *sense → decide → act* with one deliberate gap, and the gap is where a person sits. Every system Orbact builds runs with supervised autonomy, so the brand device *is* the operating rule. We refuse the category default: a dark "AI agency" page with neon glow, stock robots and a logo wall of borrowed trust.

**OWN-WORLD.** Warm paper (#FAF9F6) and soft, lifted surfaces for clarity. Deep ink (#111111) panels where the work turns technical. A single rose signal (#F43F5E) marks *action*, and mint (#B8EAD9) marks *human-approved / safe state*. Display type is a wide-set variable grotesque, large and tight. Everything interactive is a pill; containers are big soft-radius slabs. Technical moments borrow Raycast's restraint: mono numerals, keycaps and status chips, never a terminal costume.

**STORY.** The visitor understands *what* Orbact builds (three layers that connect), *how* (six engineering phases, simulation-first robotics), and *why to trust it* (a human checkpoint everywhere it matters, and no fake proof). Then they act: start a project, book a discovery call, or ask the assistant.

**FIRST VIEWPORT.** An inset hero panel: 12px margin on mobile, 16px on desktop, 36px radius, full `100svh` height. A floating pill nav is centred at the top. In the centre sits a large, softly lit open ring in rose, with a cooler mint counter-light; its gap sits at 10 o'clock with a small mint node. Inside the ring's hole is a centred stack:
- a pill tag "Robotics · Agentic AI · AI Automation";
- the H1 *Intelligence. Engineered.* on two lines at display-xl;
- a lead paragraph of 2 lines max at 46ch;
- the CTA pair: **Start a project** (ink pill, magnetic) and **Explore services** (light pill).

A notch tab at the bottom centre reads "Scroll". Everything is complete above the fold at 1280×800 and at 375×812.

**FORM.** The world is pinned by the brief (Premium Editorial Tech Minimalism + references + Apple/Clay/Raycast), so the concept roll was skipped. The rendition must still avoid the "cream + red + editorial serif" AI cluster, so: no serif display, no italic accents, no tracked-mono section labels. Section labels use the reference's pill-with-dot tag instead.

**FINISH.** Unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

---

## 2. What we take from the references (principles, not assets)

| Source | Take | Leave |
|---|---|---|
| AgenAI refs (Design Ideas/1) | Inset rounded hero panel with blurred depth gradient; floating pill nav; pill tags with a dot; huge soft-radius cards with gentle lift; dark inverted slabs whose top edge carries a small notch tab; numbered process cards (`01/03` with a faded denominator); work cards with a meta row (Description · Deliverables · Industry); FAQ as stacked pill rows; ghost big-wordmark footer | Their copy, logo, partner logos, testimonials, "230K" style stats, team grid, pricing tables, Figma badge |
| Pixro ref (Design Ideas/2) | Mixed-weight headline rhythm (ghosted vs solid words); a dark showcase slab of tilted screens; giant faded section titles behind content; marquee word band | Inline emoji/photos inside headlines, orange brand, "trusted by founders" avatars |
| Apple tokens | Negative tracking that tightens with size; one interactive colour per job; 17px body; generous 64px+ section rhythm; flat hierarchy through scale, not decoration; centred hero stacks; pill radius for every action | Blue, SF Pro, Apple's ban on card containers (our references are card-led) |
| Mobbin tokens | Achromatic discipline (weight does the work of colour); 9999px pills for every interactive; 16–24px container radii; 1px hairline borders before shadows on dense grids | Pure white canvas, zero-chroma rule (we have a brand accent) |
| Raycast (brief) | Keycap hints, command palette, crisp status chips, instant keyboard UI with no open/close animation | Dark-only theme, gradients on everything |
| Clay (brief) | Editorial composition: asymmetric statements, big type against air, art-directed image crops | Illustrations-as-filler |

---

## 3. Tokens

All tokens live once, in `app/globals.css` under Tailwind v4 `@theme`. Components reference tokens and never raw hex.

### 3.1 Colour

| Token | Value | Role | Contrast (verified) |
|---|---|---|---|
| `--color-ink` | `#111111` | Primary text on light, dark panels, primary button fill | 18.6:1 on paper |
| `--color-paper` | `#FAF9F6` | Default canvas, text on dark | 18.6:1 on ink |
| `--color-paper-sunk` | `#F1EFE9` | Recessed bands that hold card grids (bento, process, FAQ) | n/a (surface) |
| `--color-surface` | `#FFFFFF` | Lifted cards on paper / paper-sunk | n/a |
| `--color-ink-raised` | `#1A1A1A` | Cards on ink | n/a |
| `--color-ink-line` | `rgb(255 255 255 / 0.08)` | Hairlines on ink | decorative |
| `--color-line` | `#E6E3DC` | Hairlines on paper | decorative |
| `--color-graphite` | `#5C5C58` | Secondary text on paper | 6.3:1 on paper ✓ AA |
| `--color-mute` | `#8A8984` | Decorative/large-only text (faded denominators, ghost words) | 3.3:1, **large text ≥24px or decoration only** |
| `--color-fog` | `#A3A29C` | Secondary text on ink | 7.4:1 on ink ✓ AA |
| `--color-rose` | `#F43F5E` | Accent: graphics, large text (≥24px, or ≥18.66px bold), focus rings, dots, active arcs | 3.5:1 on paper (large/graphics only); **5.1:1 on ink, so small text on dark is OK** |
| `--color-rose-ink` | `#BE123C` | Rose for **small text on light** (links, inline emphasis, error text) | 6.0:1 on paper ✓ AA |
| `--color-mint` | `#B8EAD9` | Human-approved / safe / success state; chips and arcs on ink; tinted fills on paper | text on ink 14:1; ink text on mint 13.9:1 |
| `--color-mint-ink` | `#1F6B55` | Mint-family text on light (status text "Approved") | 6.1:1 on paper ✓ AA |

**Strategy: Restrained + one Committed field.** The page is paper and ink. Rose appears in exactly three roles: the action signal (primary CTA hover glow, active state, the ring), wayfinding dots, and focus. Mint appears only where a human approves or a system is in a safe state. One section per page may *commit*: the hero ring and the robotics slab carry rose at field scale.

**Gradient recipes** (static fallback for the hero, also the CTA card):
- `--grad-hero`: layered radials on paper. A rose radial (#F43F5E at 55%, 0→60% of the ring radius) sits upper-right, a soft coral bleed (#FF8A73 at 35%) lower-left, a mint counter-glow (#B8EAD9 at 40%) bottom-centre, all under `filter: blur(60px)`. A 2% monochrome noise overlay (inline SVG) prevents banding.
- `--grad-ink-sheen`: on ink, a `linear-gradient(180deg, rgb(255 255 255 / 0.06), transparent 40%)` top sheen for dark cards.

### 3.2 Typography

Families (self-hosted via `next/font`, `display: swap`, subset latin, variable axes preserved):

| Token | Family | Use | Why |
|---|---|---|---|
| `--font-sans` | **Mona Sans** (variable: wght 200–900, wdth 75–125; OFL) | Everything: display, UI, body | A grotesque with a width axis: wide-set display reads *engineered*, normal width reads clean in body, and the expanded width carries the wordmark. One file family keeps bytes down. Not one of the overused AI-template faces. |
| `--font-mono` | **Martian Mono** (variable; OFL) | Numerals in counters and process indices, keycaps, the chat meta line, tech chips only | Wide, technical numerals that match Mona's wide display. Never used for section labels or body. |

Fallback stacks are metric-adjusted with `adjustFontFallback`. If Mona Sans is not in `next/font/google` for the installed Next version, self-host the GitHub release woff2 via `next/font/local`. Verify that at scaffold time.

Display settings: `font-variation-settings: "wdth" 112`, weight 620, `font-feature-settings: "ss01", "cv11"` if present (checked at build). Body: wdth 100, weight 400. Numerals: `font-variant-numeric: tabular-nums` in counters and tables.

**Scale** (fluid; rem based on 16px):

| Token | Size | Line | Tracking | Weight / wdth | Use |
|---|---|---|---|---|---|
| `display-xl` | `clamp(3rem, 7.4vw, 7.5rem)` | 0.94 | −0.045em | 640 / 115 | Hero H1 only (2 lines max) |
| `display` | `clamp(2.5rem, 5.4vw, 5.25rem)` | 0.98 | −0.04em | 620 / 112 | Page H1s, big statements |
| `h2` | `clamp(2rem, 3.8vw, 3.5rem)` | 1.04 | −0.032em | 600 / 108 | Section titles |
| `h3` | `clamp(1.375rem, 2vw, 1.75rem)` | 1.18 | −0.018em | 580 / 104 | Card titles |
| `lead` | `clamp(1.125rem, 1.45vw, 1.375rem)` | 1.5 | −0.01em | 420 / 100 | Hero sub, section intros |
| `body` | `1.0625rem` (17px) | 1.62 | −0.006em | 400 / 100 | Running text, ≤ 68ch |
| `small` | `0.9375rem` (15px) | 1.5 | 0 | 420 / 100 | Card body, meta |
| `caption` | `0.8125rem` (13px) | 1.4 | 0.01em | 500 / 100 | Tag pills, field hints |
| `mono-num` | `clamp(2.5rem, 6vw, 5rem)` | 1 | −0.02em | Martian 500 | Process index "01", counters |
| `wordmark` | `clamp(6rem, 24vw, 22rem)` | 0.8 | −0.06em | 800 / 125 | Footer ghost wordmark |

Rules: headlines use `text-wrap: balance`, paragraphs use `text-wrap: pretty`. The ghost-word device, where part of a headline is set in `--color-mute` (from the Pixro ref), is allowed once per page, only on display sizes (≥40px), never carrying meaning alone.

### 3.3 Spacing

Base 4px. Scale tokens: `1=4 2=8 3=12 4=16 5=20 6=24 8=32 10=40 12=48 16=64 20=80 24=96 32=128 40=160`.

- **Section rhythm:** `--section-y: clamp(72px, 10vw, 140px)`, used at every section seam. A section's padding-block is never 0.
- **Page gutter:** `--gutter: clamp(20px, 4vw, 48px)` as padding-inline on containers only, never as a padding shorthand.
- **Card padding:** 24px (mobile) → 32px (≥768) → 40px (large bento tiles).
- **Stack gaps:** 8 (tight), 16 (default), 24 (group), 48 (block).

### 3.4 Radii

| Token | Value | Use |
|---|---|---|
| `--radius-pill` | 9999px | Every button, tag, chip, input-pill, nav, FAQ row |
| `--radius-panel` | 36px | Inset hero panel, full-bleed slabs (dark sections), CTA card |
| `--radius-card` | 28px | Bento tiles, process cards, work cards |
| `--radius-card-sm` | 20px | Nested cards, media inside cards, form card |
| `--radius-field` | 14px | Text areas and multi-line fields |
| `--radius-key` | 6px | Keycaps (⌘K) |

### 3.5 Elevation (soft surface)

Shadows are layered, low-alpha and warm-ink tinted. Each lifted card also has a 1px top inner highlight. That highlight is what makes the reference cards read "soft".

| Token | Value | Use |
|---|---|---|
| `--shadow-1` | `inset 0 1px 0 rgb(255 255 255 / .9), 0 1px 2px rgb(17 17 17 / .04), 0 4px 12px rgb(17 17 17 / .04)` | Pills, tags, light buttons, FAQ rows |
| `--shadow-2` | `--shadow-1, 0 16px 40px -12px rgb(17 17 17 / .12)` | Cards, bento tiles, form card |
| `--shadow-3` | `0 24px 64px -16px rgb(17 17 17 / .22), 0 2px 6px rgb(17 17 17 / .06)` | Floating nav (scrolled), command palette, chat panel |
| `--shadow-btn-ink` | `inset 0 1px 0 rgb(255 255 255 / .16), 0 6px 16px -4px rgb(17 17 17 / .35)` | Primary ink pill |
| `--shadow-ink-card` | `inset 0 1px 0 rgb(255 255 255 / .06), 0 0 0 1px rgb(255 255 255 / .06)` | Cards on ink (no drop shadow on dark) |

Shadows are static: hover never animates `box-shadow`. Hover lift is `transform: translateY(-2px)` plus an opacity fade-in of a pre-rendered stronger-shadow pseudo-element.

### 3.6 Z-index, breakpoints, containers

- Z: `base 0 · raised 10 · sticky 40 · nav 50 · overlay 80 · palette 90 · chat 95 · toast 100 · loader 110`.
- Breakpoints (min-width): `sm 480 · md 768 · lg 1024 · xl 1280 · 2xl 1536`. Designed for 360 / 375 / 768 / 1024 / 1440 / 1920.
- Containers: `--max-text: 68ch`, `--max-content: 1320px`, `--max-wide: 1520px` (hero panel and dark slabs stretch to viewport minus margin).

---

## 4. Grid and layout

- **12 columns** at ≥1024 (gap 24px), **8 columns** at 768–1023 (gap 20px), **4 columns** below 768 (gap 16px). Content sits in `--max-content`, centred, with `--gutter` padding-inline.
- Editorial asymmetry: section headers default to a 5/7 split (title left in 5 cols, intro right in 7) on ≥1024; centred stacks are reserved for the hero, the big statement and the CTA.
- Bento uses irregular spans and never a 3×2 even grid. The largest tile carries the lead idea.
- Dark slabs are full-bleed minus 16px margin with `--radius-panel`, and they carry the notch tab on the top edge as a section-entry marker.
- Mobile from 360px: single column; bento tiles stack in story order; no horizontal scroll except intentional carousels (Works on mobile), which use scroll-snap with visible affordance.

---

## 5. Components

Each component lists its states: default, hover (fine pointer only), focus-visible, active, disabled, loading, and error where relevant.

### 5.1 Navigation (floating pill → compact)

- **At top:** a pill container (`--radius-pill`, surface at 72% opacity, `backdrop-filter: blur(16px)` with a solid fallback, `--shadow-1`), centred, max 760px. It holds the logo mark + "Orbact" wordmark, then links (Services, Works, About, Contact), then a ⌘K keycap button, then the **Start a project** ink pill.
- **Scrolled > 80px:** it morphs. Padding shrinks, `--shadow-3` fades in via an opacity layer, and the wordmark collapses to the mark via a scale/opacity crossfade. Scrolling down more than 400px hides it with `translateY(-120%)`; scrolling up reveals it. A focus-within inside the nav pins it visible.
- **Mobile (<768):** logo + menu button. The menu opens a full-screen sheet (Radix Dialog) listing big links at h2 scale. Focus is trapped, Esc closes, and focus returns to the trigger.
- The current page is marked with `aria-current="page"` plus a rose dot under the link.

### 5.2 Buttons

| Variant | Spec |
|---|---|
| Primary (ink pill) | 48px high (44 on mobile), padding-inline 22px, ink fill, paper text 15px/560, `--shadow-btn-ink`. Hover: a rose glow pseudo-element (radial, opacity 0→1, 180ms) and arrow nudge `translateX(2px)`. Active: `scale(.97)`, 120ms. Magnetic on fine pointers: max 6px pull, released with 500ms ease-out. |
| Secondary (light pill) | Surface fill, ink text, `--shadow-1`, same metrics. Hover: `translateY(-1px)`. |
| Ghost link | Text + arrow, rose-ink on light and paper on dark, underline offset 4px drawn by a `scaleX` pseudo on hover. |
| Icon button | 40px circle (24px minimum target, 44 on touch), same press rules. |

Loading: a label crossfade with a 2px blur mask and a 14px spinner; the width is locked to prevent layout shift. Disabled: 40% opacity with `aria-disabled` and no pointer events.

### 5.3 Tag / pill label

Caption size, padding 6px 12px, surface fill, `--shadow-1`, a 6px rose dot before the label. On ink: ink-raised fill, fog text, rose dot. These replace eyebrow mono labels everywhere.

### 5.4 Cards

- **Light card:** surface, `--radius-card`, `--shadow-2`, padding per §3.3.
- **Dark card:** ink-raised, `--shadow-ink-card`, `--grad-ink-sheen`.
- **Cursor glow** (bento and service cards, fine pointer only): a 420px radial pseudo-element (rose at 14% on light, mint at 10% on ink), positioned with `transform: translate(var(--mx), var(--my))`. Opacity goes 0→1 on enter. Pointer coordinates are written once per frame (rAF-throttled) and only on the hovered card.

### 5.5 Bento tile (home services)

Irregular 12-col layout on ≥1024:
- **Robotics:** 7 cols × 2 rows, ink. A hardware image with a "sensor view" overlay (SVG detection boxes + labels drawn in on view).
- **Agentic AI:** 5 cols. A live "agent run" mini-log of tool-call rows ticking in, ending on an *Awaiting approval* row with a mint chip.
- **AI Automation:** 5 cols. A node graph of 4 nodes with a travelling pulse dot.
- **Custom AI Engineering:** a full-width thin foundation strip beneath, captioned "Underneath all three".

Each tile has a title (h3), one line of copy, and a ghost link to `/services#…`.

### 5.6 Process card / pinned phases ("How we work")

The process index shows as `mono-num` "01" with a faded "/06" in mute, then the phase title (h3), body (small, ≤ 52ch), and a duration-free chip row of deliverables. There are no time estimates, since we don't promise timelines. The pinned variant is in §6.4.

### 5.7 Work card

Media at 16:10 (`--radius-card-sm`, `object-fit: cover`) with a **Concept** or **Sample** badge top-left. That badge is mandatory for seeded entries and uses an ink pill with paper text. Below: the title (h3, 2 lines max), then a meta row of three columns (Service · Industry · Deliverables) at caption size with mute labels. Hover: the media scales to 1.03 inside a clipped frame over 600ms ease-out.

### 5.8 Filters (Works)

A row of pill toggles (`role="radiogroup"` per facet, or `aria-pressed` toggles). Active is an ink fill with paper text; inactive is surface with ink text. Filter state syncs to `?service=&industry=`. Results update via a View Transition cross-fade, or instantly under reduced motion. The result count is announced politely.

### 5.9 FAQ accordion

Built on Radix Accordion. Each row is a pill-shaped surface (`--radius-pill` when closed, morphing to `--radius-card-sm` when open via a clip-path/opacity crossfade; no height animation on the radius). The question is in small/560 and the trailing icon is a 28px ink circle with a +/– glyph. Content opens with a grid-rows 0fr→1fr transition, which is the single allowed layout animation. It is fast (220ms) and disabled under reduced motion.

### 5.10 Forms (contact, discovery call, newsletter)

- The form card sits on the CTA gradient (reference "Let's build intelligent things"): a surface card with `--radius-card` and padding 32/40.
- Fields: a label above (caption/560), the input 48px high, `--radius-field`, a 1px line border, and the paper-sunk fill becoming surface on focus. Focus ring: 2px rose outline with 2px offset.
- Errors: rose-ink text below the field, `aria-describedby` linking, an icon plus text (never colour alone), and a focus move to the first invalid field on submit.
- Submit is the primary button with a loading state. Success replaces the form with a confirmation panel (mint check, what happens next, plus a reference ID); focus moves to the panel heading.
- The honeypot field is visually hidden and `tabindex=-1`, with `autocomplete="off"`. The Turnstile widget appears only after the first field interaction, rendered in "interaction-only" or "managed" mode.
- Discovery call: a segmented control (Send a message / Request a discovery call). The call variant adds preferred-days chips plus a timezone (prefilled from `Intl`).

### 5.11 Chat assistant

- **Launcher:** a bottom-right ink pill "Ask Orbact" with an assistant glyph. It shows a label at ≥768 and is icon-only on mobile.
- **Panel:** a 400×640 card on desktop (bottom-right, `--shadow-3`) or a full-height sheet on mobile.
- **Header:** "Orbact assistant", an **"AI"** chip and a disclosure line ("I'm an AI assistant. A person reviews anything important."), plus close.
- **Log:** `role="log"` with `aria-live="polite"`. User bubbles are ink; assistant replies are plain text on surface. Tool events (lead captured, call requested, handoff) render as compact status rows with mint chips.
- **Composer:** textarea plus a character counter at 800/1000 and send. Enter sends; Shift+Enter adds a newline.
- **States:** connecting, streaming (a caret, not dots), rate-limited, budget-exhausted and offline. Each of the last three degrades to a friendly fallback that links to the contact form.
- **Motion:** the panel enters with `opacity` plus `translateY(12px)→0` over 240ms ease-drawer and exits in 160ms.

### 5.12 Command palette (⌘K / Ctrl+K)

Built on cmdk inside a Radix Dialog. It opens **without animation** (keyboard-initiated, high frequency: Raycast rule): a centred panel 640px wide with `--shadow-3`, plus a scrim. Groups: Pages, Services, Works (CMS), Actions (Start a project, Book a discovery call, Ask the assistant, Toggle motion). Rows show keycaps for shortcuts. The palette is lazy-loaded on first open; the trigger is a nav keycap button that is visible and focusable.

### 5.13 Marquee (tech ecosystem)

Two rows of **text wordmarks** set in the sans at h3 size, mute → ink on hover. They are names only, never vendor logos: no trademark use, and no partnership is implied. Row 2 runs in reverse. Motion is a CSS `@keyframes translateX` that runs linearly, using a duplicated track that is `aria-hidden` on the copy. The marquee pauses on hover, on focus-within, off-screen (IntersectionObserver) and under reduced motion; when paused it becomes a static wrapped list. Caption beneath: "Tools we work with. Chosen per project."

### 5.14 Counters

These are used only for **true, document-backed facts**: 3 service layers, 6 engineering phases, 7 internal AI agents in development, 1 accountable senior engineer per project. The final value is in the server HTML, so there is no CLS and screen readers read the real number. The count-up runs once in view over 1.2s ease-out with tabular nums; under reduced motion it stays static.

### 5.15 Footer

Ink slab with `--radius-panel` at the top corners. It holds: newsletter signup (email pill input plus button, with a double opt-in note), link columns (Services, Company, Legal), a contact email, social links, the motion toggle ("Reduce motion" switch) and a ⌘K hint. The ghost **ORBACT** wordmark (`wordmark` token, paper at 6% opacity, clipped at the baseline) closes the page. "Back to top" is a ghost link.

### 5.16 Loader (first visit only)

The ring mark draws (`stroke-dashoffset` on an SVG circle, then the gap opens) in ≤ 700ms. The overlay fades out over 300ms. It is gated by `sessionStorage` and skipped entirely under reduced motion, Save-Data or a repeat visit. The hero content paints underneath from the first frame, so LCP is never blocked: the overlay is `pointer-events: none`, small, and holds no text nodes larger than the H1.

### 5.17 Scroll progress

A 2px rose bar fixed to the top edge, driven by `transform: scaleX()`. It uses a CSS scroll-driven animation (`animation-timeline: scroll(root)`) where supported, with a tiny passive-listener fallback. It is hidden on short pages (< 2 viewports).

### 5.18 Toasts

Bottom-centre, ink pill with paper text, entering via `translateY(100%)` and opacity over 240ms. Used only for non-blocking confirmations such as "Link copied" or "Subscribed — check your inbox".

---

## 6. Motion system

### 6.1 Principles

1. **Every effect has a job:** explain (process, layers), orient (nav, progress, page transitions), confirm (press, submit), or reward a rare moment (loader, first hero reveal). Decoration that repeats goes.
2. **Animate `transform` and `opacity` only.** Exceptions, each listed: SVG `stroke-dashoffset` (loader, ring arcs), `clip-path` (image reveals), and the FAQ `grid-template-rows` transition.
3. **Keyboard-initiated UI does not animate:** command palette open/close, and focus moves.
4. **Lazy by default:** effects initialise when their section is within one viewport (IntersectionObserver `rootMargin: 100% 0px`) and are torn down when unmounted.
5. **Interruptible:** UI uses CSS transitions or springs; keyframes are only for constant loops (marquee).

### 6.2 Easing tokens

| Token | Curve | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Entrances, UI feedback (default) |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | On-screen movement, morphs |
| `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Panels, sheets, chat |
| `--ease-editorial` | `cubic-bezier(0.16, 1, 0.3, 1)` | Slow reveals, hero, image clips |
| `linear` | — | Scrubbed timelines (scroll is the easing), marquee |

`ease-in` is never used for UI.

### 6.3 Duration tokens

| Token | ms | Use |
|---|---|---|
| `--dur-press` | 120 | Button press scale |
| `--dur-hover` | 180 | Hover glows, colour, underline |
| `--dur-ui` | 220 | Menus, accordion, toggles |
| `--dur-panel` | 280 | Chat panel, mobile nav sheet (exit 160) |
| `--dur-page` | 360 | Page transition cross-fade |
| `--dur-reveal` | 700 | Section reveals, image clips |
| `--dur-hero` | 1100 | First hero entrance (once) |

Stagger: 40ms between siblings, max 6 items (then batch). Exits are faster than entrances (about 60%).

### 6.4 Scroll patterns

| Pattern | Spec | Where |
|---|---|---|
| Smooth momentum scroll | Lenis (`lerp 0.1`, `wheelMultiplier 1`), driving `ScrollTrigger.update` via `gsap.ticker`. Native scroll on touch, under reduced motion, and in low-power mode. Anchor links and focus jumps go through `lenis.scrollTo` with an `offset` for the nav. | Global |
| Pinned scrub ("How we work") | ≥1024 only. The section pins for `6 × 70vh`. Scroll progress maps to: the active phase index, the arc segment fill (stroke-dashoffset), a cross-fade of the phase copy (opacity + 12px y), and the counter `01→06`. Snap to phases (`snap: 1/5`, `duration 0.4`). Below 1024 it becomes a vertical stack of process cards with a sticky progress rail. | Home |
| Word-by-word reveal | Words are pre-split **in the server component** into spans (no SplitText runtime). Each word scrubs opacity 0.16→1 across the paragraph's travel from 80% to 30% of the viewport. The text is fully present in the DOM and to screen readers. Under reduced motion all words show at full opacity. | Home statement, About philosophy, Services intro |
| Layered parallax | 2–3 layers (backdrop, subject, overlay UI) with scrub transforms at 0.85 / 1 / 1.12 speed. Max travel ±80px. ≥1024 and fine pointer only. | Robotics slab, hero ring (subtle) |
| Image clip reveal | `clip-path: inset(0 0 100% 0)` → `inset(0)` with a slight scale 1.06→1 over `--dur-reveal` `--ease-editorial`, triggered once in view. | Work media, robotics imagery |
| Section reveal | Children fade from `translateY(16px)` and opacity 0 over `--dur-reveal` with a 40ms stagger, once. | Generic |
| Layer diagram pin | Services: three stacked layer cards (Automation → Agents → Robotics) assemble as you scroll, each lighting its connector. ≥1024 only; static stacked diagram below. | Services |

Max **two pinned sections per page**. Every pinned section has an equivalent non-pinned layout at <1024px and under reduced motion.

### 6.5 Interaction micro-motion

- Press: `scale(.97)`, 120ms. Hover effects only inside `@media (hover: hover) and (pointer: fine)`.
- Magnetic CTA: the primary pill translates toward the pointer within a 60px field (max 6px) using a `transform` transition (`--ease-out`, 400ms) and returns in 500ms. Primary CTAs only.
- Cursor glow: §5.4.
- Page transitions: the View Transitions API (`experimental.viewTransition` in Next, verified at scaffold). The root cross-fades with an 8px rise over 360ms, and the nav and footer are excluded via `view-transition-name`. With no support or reduced motion, there is no transition.
- Nav morph: §5.1, IntersectionObserver sentinel plus CSS transitions.

### 6.6 Reduced motion, pause control, low power

The motion level resolves to `full | reduced` from:
- `prefers-reduced-motion: reduce`;
- the site **Reduce motion** toggle (footer + ⌘K action, persisted in `localStorage`, which counts as functional storage);
- low-power signals: `navigator.connection.saveData`, `prefers-reduced-data`, `deviceMemory ≤ 2`, `hardwareConcurrency ≤ 2`, or a coarse pointer at a viewport under 768px. (≤ 4 flagged ordinary laptops, so the thresholds were lowered during the build.) Low-power forces only the **heavy** tier off (WebGL, Lenis, pins, parallax).

Under `reduced`, the following are off: Lenis, pins, scrubs, parallax, magnetic, marquee motion, the loader, counters animating, and WebGL. What stays: opacity fades ≤ 200ms, colour/hover feedback, and the accordion open (instant). The toggle is exposed as `data-motion` on `<html>` so CSS and JS share one source of truth. This satisfies WCAG 2.2.2 (pause, stop, hide) for the marquee and any auto-moving content.

### 6.7 The single WebGL scene (hero ring)

- One full-panel canvas on Home only. Raw WebGL2 fragment shader (SDF open torus with soft subsurface-style gradient, rose→coral body, mint rim light, slow 40s rotation, ≤ 4° pointer-driven tilt with spring smoothing). No three.js (see CLAUDE.md decision).
- **Loaded after LCP:** `requestIdleCallback` after `load`, and only when: motion level `full`, fine pointer, viewport ≥ 1024, WebGL2 available, and the tab visible. The canvas fades in over the static image (opacity 0→1, 600ms).
- **Static fallback** (always rendered first, and the only thing mobile/low-power/reduced/Save-Data ever loads): a pre-rendered AVIF/WebP still of the same ring frame (`next/image`, `priority`, `sizes="100vw"`), plus `--grad-hero`.
- Pauses when off-screen (IntersectionObserver) or the tab is hidden; DPR capped at 1.5; the render loop is capped at 60fps; `webglcontextlost` is handled by falling back to the still.

---

## 7. Per-page storyboard

Mode per page: Home, Services, Works and About are **Persuade**; case studies are **Experience**; Contact is **Operate**; Legal is **Read**.

### Home `/`
1. **Loader** (first visit, ≤ 700ms) → ring draws, gap opens.
2. **Hero** — First viewport per §1. Entrance (once): the ring fades/scales 0.96→1, the H1 lines rise 24px with a 60ms stagger, then the lead and CTAs follow. The ring tilts subtly with the pointer (WebGL) or holds still (fallback).
3. **Statement** (paper) — A word-reveal of *"Intelligence should create action, not complexity."* at display size, then the positioning paragraph (doc §13) in lead, left-aligned in 7 columns with a 5-column offset.
4. **Three core services** (paper-sunk) — Section tag "Services". H2 *"One system. Three layers."* Bento per §5.5 with cursor glow. The foundation strip reads "Underneath all three: custom AI engineering — APIs, apps, integrations and data systems."
5. **How we work** (ink slab with notch tab) — Pinned, 6 phases around the ring (§6.4), each phase from doc §6. It closes with the callout *"Our rule on AI: not every problem needs it."*
6. **Robotics** (ink, rose committed field) — *"From code to circuits."* Layered parallax: a PCB/sensor image backdrop, the hardware subject, and a sensor-view overlay UI (detection boxes, labels, a "Human override: armed" mint chip). Three short points: simulation-first, safety constraints and fail-safes, a human in the loop. Ghost link to Services → Robotics.
7. **Selected work** (paper) — 3 CMS works (Concept/Sample badges), with a "View all work" link. Mobile: snap carousel.
8. **Tech ecosystem marquee** (paper) — §5.13.
9. **By design** (paper-sunk, counters) — the four true counters (§5.14), each with a one-line explanation.
10. **FAQ** (paper) — 5–6 CMS questions, §5.9.
11. **CTA** (gradient card, panel radius) — *"Let's build intelligent things."*, two CTAs plus "or ask the assistant" ghost link.
12. **Footer** — §5.15.

### Services `/services`
1. **Hero**: a short paper hero with H1 *"Intelligence, engineered across software and the physical world."* (editable) and a word-reveal lead.
2. **Sticky sub-nav** (pill tabs, scroll-spy): Robotics · Agentic AI · AI Automation · Custom AI Engineering.
3. **Each service section** follows the same anatomy: tagline (doc §16), H2, intro, a **Capabilities** grid (cards, 2–3 cols), **Technologies** (chips), **Outcomes** (bullets prefixed "Can help…", ending "Results are measured per project."), and a callout. The callout is *Supervised autonomy* for Agents, *Safety & simulation-first* for Robotics, and *Human review built in* for Automation.
4. **How they connect**: a pinned layer diagram (§6.4) with the doc §4 example chain (orders → planning agent → robot on the floor).
5. **Process strip**: compact 6 phases (non-pinned), linking to Home's section.
6. **CTA**.

### Works `/works` and `/works/[slug]`
- **Index:** H1 *"Selected work"* plus an honest intro line ("Early concept and sample builds while our client portfolio grows."), filters (§5.8), a grid of 2 cols at ≥1024 and 1 col on mobile, and an empty state.
- **Case study:** a hero with a full-bleed media clip reveal and the badge; a meta row (Service, Industry, Deliverables, Stack); the sections **Challenge → Approach → System** (architecture diagram, SVG from CMS image) **→ Human checkpoints → Outcome** (qualitative for samples, never numbers); then next/previous work and a CTA. A banner at the top states the entry is a concept/sample.

### About `/about`
1. **Hero:** H1 *"An engineering company where software meets circuits."* plus the mission.
2. **Mission / Vision** as two large cards.
3. **Philosophy:** word-reveal statement.
4. **Founder-led, AI-assisted:** the founder card (placeholder until provided) plus a Raycast-style "roster" list of the 7 internal agents, each with a role and a status chip **"Assisting"** or **"In development"** (doc §8). The caption states they extend, not replace, the founder's judgment.
5. **Roadmap:** a three-stage horizontal timeline (doc §12). Stage 1 is current (rose dot); the progress line scrubs on scroll (≥1024) or is static otherwise.
6. **Who we serve:** an industries grid (doc §5) with one line each.
7. **Why Orbact:** 7 principles (doc §7) as a numbered list, then the CTA.

### Contact `/contact`
Operate mode: calm, no scroll theatre. A split layout: on the left, the H1 *"Let's build intelligent things."*, what happens next (3 steps), direct email and response expectations ("We reply within two business days" only if the founder confirms, otherwise omitted). On the right, the form card (§5.10) with the message/discovery-call segmented control. FAQ beneath.

### Legal `/privacy`, `/terms`
Read mode: a 68ch column, h2/h3 hierarchy, a table of contents on ≥1024, the last-updated date, and a data-deletion section with instructions. CMS-driven. Placeholder text is marked **"Draft — needs legal review"** and is noindexed until approved.

### 404
A broken ring (the gap widened, slowly drifting) with the message *"This page left the orbit."*, search via ⌘K, and links to Home, Services and Contact.

---

## 8. Effects budget

**JS budget:** ≤ 170KB gzip initial on every route, target 140KB. Heavy effects are separate lazy chunks.

| Effect | Purpose | Tech | Initialised | Est. cost (gz) | Fallback |
|---|---|---|---|---|---|
| Framework + shell (nav, footer, motion provider) | — | Next/React | Initial | ~110KB | — |
| Smooth scroll | Momentum feel | Lenis | Initial (idle) | ~4KB | Native scroll |
| Scroll engine (pins, scrubs, parallax, word reveals) | Storytelling | GSAP core + ScrollTrigger | Lazy: dynamic import when the first scroll section nears the viewport | ~38KB | Static layouts |
| Component springs / presence (chat panel, magnetic fallback) | Feedback | Motion via `LazyMotion` + `m` | Lazy with chat/interactive islands | ~18KB | CSS transitions |
| Hero ring | Brand signature | Raw WebGL2 shader | After LCP + idle, desktop only | ~6KB | AVIF still + CSS gradient |
| Command palette | Power navigation | cmdk + Radix Dialog | Lazy on first ⌘K/click | ~12KB | Nav links |
| Chat assistant | Conversation | AI SDK React | Lazy on launcher click | ~25KB | Contact form |
| Turnstile | Bot defence | Cloudflare script | Lazy on first form/chat interaction | external | Server rejects without a token |
| Counters, nav morph, cursor glow, progress, marquee | Orient / feedback | CSS + ~2KB of vanilla TS | Intersection-gated | ~3KB | Static |
| Page transitions | Orientation | View Transitions API | Native | 0 | None |

**Rendering cost rules:** at most one `backdrop-filter` surface on screen (the nav), blur ≤ 20px elsewhere, no animated `box-shadow`/`filter`, `will-change` only during active animation, and every canvas/video paused off-screen.

---

## 9. Imagery and iconography

- **Photography:** real hardware, circuit detail, sensor views and clean product-style renders (Brand Commitments). Until Orbact supplies its own, use licensed stand-ins (Unsplash) of PCBs, sensors, robotic arms and machine-vision rigs, never humanoids. Each image is recorded in `public/images/PROVENANCE.md` with its source, licence and a "replace with real" flag. Art direction: desaturated with ink shadows and a slight warm cast; one rose light accent allowed.
- **Media density (user requirement):** every page carries at least one strong visual moment beyond type, whether real imagery, a video loop, the WebGL ring or an interactive synthetic UI. Imagery must be vivid and art-directed (dramatic light, macro detail, depth of field, rose/mint light accents), never flat, generic or "stocky". Reject any image that would pass as filler.
- **Video loops:** muted, `playsinline`, `loop`, no audio track, 6–12s, ≤ 2.5MB (VP9 WebM + H.264 MP4 at 1280w, 24fps), with a poster in AVIF. `preload="none"` until the section nears the viewport; play/pause via IntersectionObserver; paused under reduced motion, Save-Data and low power (poster only). Never the LCP element. Each loop has an accessible label and a visible pause control when it is larger than a card. Placements: the robotics slab (hardware/sensor footage), the Services hero, the service layer cards, and the About lab strip.
- **AI-generated visuals** (project heroes, abstract system renders) are produced with Gemini image models at 16:10/4:5. Prompts follow the photography direction above and are stored next to each file in PROVENANCE.md. They are labelled "AI-generated visual" in the credit line.
- **Synthetic UI** (agent run, sensor view, node graph) is built in HTML/SVG so it stays crisp, themeable and accessible. It is labelled illustrative wherever a visitor could mistake it for a real client system.
- **Formats:** AVIF/WebP via `next/image` with explicit `sizes`. Hero still ≤ 120KB at 1440w and ≤ 60KB at 750w; card images ≤ 80KB.
- **Icons:** Lucide (tree-shaken, 1.5px stroke, 20/24px), used sparingly as functional affordances (arrow, plus, close, check, mail). No decorative icon tiles in bento cards; typography and synthetic UI carry them.
- **Logo:** an SVG traced from `BonW.png`: an annulus with the gap at roughly 10–11 o'clock and angled cut edges. Ink on light, paper on dark. The minimum size is 20px for the mark and 72px for the lockup. The wordmark "Orbact" is set in Mona Sans 620/wdth 112 beside the mark until a drawn wordmark exists.

---

## 10. Accessibility rules (WCAG 2.2 AA)

- **Contrast:** use only the pairings in §3.1. Rose on light is for large text and graphics only; small rose text on light uses `--color-rose-ink`.
- **Focus:** a 2px rose ring with 2px offset on light, and a 2px mint ring on ink. Never removed. It is visible on every interactive element, including cards whose whole surface is a link (`:focus-visible` on the inner link, with an `::after` stretch).
- **Structure:** a skip link ("Skip to content") as the first focusable element; landmarks `header/nav/main/footer`; one H1 per page; ordered headings.
- **Targets:** ≥ 24×24px (2.5.8), 44px on touch for primary controls.
- **Motion:** §6.6. The pause control is in the footer and the palette.
- **Media:** meaningful images need alt text in the CMS (a required field); decorative images get `alt=""`. Synthetic UI has an `aria-label` summary.
- **Forms:** labels are always visible; errors are text plus an icon, linked with `aria-describedby`; success and errors are announced (`aria-live`).
- **Chat:** `role="log"` and `aria-live="polite"`; the composer is labelled; streaming does not steal focus; Esc closes the panel and returns focus.
- **Language:** `<html lang="en">` from config (i18n-ready).
- **Testing:** axe on every route in CI, a manual keyboard-only pass, a screen-reader smoke test (NVDA on Windows), and 200% zoom plus 320px reflow checks.

---

## 11. Responsive rules

- Design at 1440 first, then verify 1024, 768, 375 and 360.
- The hero ring is cropped and scaled up on mobile (the ring edge bleeds off the panel) and the H1 stays at 2 lines. If a long CMS headline would push past 3 lines, `display-xl` steps down a size.
- Below 1024, every pinned section collapses to a stacked layout (§6.4). Bento stacks in story order: Agentic AI, AI Automation, Robotics, Foundation on mobile. That puts the shortest tiles first and the robotics image mid-stack, to keep the first mobile scroll light.
- The nav collapses at < 768. Filters wrap; their counts stay visible.
- Tables of meta (work cards) become stacked label/value pairs below 480.
