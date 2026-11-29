---
name: Orbact
description: A live console inside an airy white launch-catalogue flow. White, black, greys and one neon-orange signal.
colors:
  accent: "#FF5C00"
  accent-ink: "#B84100"
  accent-soft: "#FF8A3D"
  ink: "#000000"
  ink-raised: "#0E0E0E"
  ink-line: "#262626"
  paper: "#F2F2F2"
  paper-sunk: "#E8E8E8"
  surface: "#FFFFFF"
  line: "#E2E2E2"
  steel: "#E4E4E4"
  graphite: "#555555"
  mute: "#8C8C8C"
  fog: "#A3A3A3"
typography:
  display-xl:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3rem, 7.4vw, 6rem)"
    fontWeight: 640
    lineHeight: 0.94
    letterSpacing: "-0.04em"
    fontVariation: "'wdth' 115"
  display:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 5.4vw, 5.25rem)"
    fontWeight: 620
    lineHeight: 0.98
    letterSpacing: "-0.04em"
    fontVariation: "'wdth' 112"
  headline:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(2rem, 3.8vw, 3.5rem)"
    fontWeight: 600
    lineHeight: 1.04
    letterSpacing: "-0.032em"
    fontVariation: "'wdth' 108"
  title:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.375rem, 2vw, 1.75rem)"
    fontWeight: 580
    lineHeight: 1.18
    letterSpacing: "-0.018em"
    fontVariation: "'wdth' 104"
  lead:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.45vw, 1.375rem)"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.62
    letterSpacing: "-0.006em"
  small:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 560
    lineHeight: 1.4
    letterSpacing: "0.01em"
  mono-num:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "clamp(2.5rem, 6vw, 5rem)"
    fontWeight: 500
    lineHeight: 1
    letterSpacing: "-0.02em"
    fontFeature: "'tnum' 1"
  mono-terminal:
    fontFamily: "Martian Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.55
  wordmark:
    fontFamily: "Mona Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(6rem, 24vw, 22rem)"
    fontWeight: 800
    lineHeight: 0.8
    letterSpacing: "-0.06em"
    fontVariation: "'wdth' 125"
rounded:
  key: "6px"
  field: "14px"
  card-sm: "20px"
  card: "28px"
  panel: "36px"
  pill: "9999px"
spacing:
  gutter: "clamp(20px, 4vw, 48px)"
  section-y: "clamp(72px, 10vw, 140px)"
  card-pad: "24px"
  card-pad-md: "32px"
  card-pad-lg: "40px"
  panel-pad: "48px"
  max-content: "1320px"
  nav-h: "72px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.small}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-primary-on-ink:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.small}"
    rounded: "{rounded.pill}"
    padding: "0 22px"
    height: "48px"
  button-ghost:
    textColor: "{colors.accent-ink}"
    typography: "{typography.small}"
    rounded: "{rounded.key}"
  button-icon:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    size: "40px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-pad-md}"
  card-ink:
    backgroundColor: "{colors.ink-raised}"
    textColor: "{colors.paper}"
    rounded: "{rounded.card}"
    padding: "{spacing.card-pad-md}"
  slab-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.panel}"
  input:
    backgroundColor: "{colors.paper-sunk}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "0 16px"
    height: "48px"
  input-focus:
    backgroundColor: "{colors.surface}"
  status-pill:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "7px 14px 7px 10px"
  badge-concept:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "4px 12px"
  console-tab-active:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    height: "36px"
  signal-band:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
---

# Design System: Orbact

> Recorded 2026-11-29 from the shipped build (`app/globals.css`, `components/site/shell.css`, `components/sections/home/*`, the console, the inner-page sections) and the settled captures in `.impeccable/review/`. It replaces the pre-build rose/mint/paper spec in full. If this file and the code disagree, the code wins and this file is updated. Product truth lives in `PRODUCT.md`; engineering rules live in `CLAUDE.md`.

## Overview

**Creative North Star: "The Live Console in the Launch Catalogue"**

Orbact shows engineering at work. The page is an airy, light launch catalogue: a cool grey ground (`paper`), white lifted panels, big wide-set headlines and generous section spacing. Set into that flow are black instrument panels where the work happens: the Orbact Console hero (a robot cell, a terminal and a supervisor panel running one job), the process slab, the robotics slab, the project CTA card and the footer. One neon orange is the only colour on the page. It marks the live thing: the active step, the highlight bar behind "Engineered.", the progress segment, the switch that is on, the button to press next. It drenches a surface exactly once, in the "Tools we work with" band.

Photography and footage are graded to monochrome so orange stays the only hue in any frame. Depth is soft: white panels lift on layered, low-opacity shadows; black panels separate with hairline insets. Every interactive thing is a pill; every container is a big soft-radius slab. Mono type appears only where a machine would print it: terminal lines, telemetry, step codes and numerals.

Motion explains the system rather than decorating it. The console acts each step out (arm, terminal, agent panel, then the human Approve); circuit-field canvases trace orange signals across a dot grid behind page heroes; scroll timelines grow the media reel, burst the statement deck and scrub the statement's words in. Everything resolves to a complete, readable settled state under reduced motion (the `data-motion="reduced"` attribute on `<html>`), and loops run only while on screen.

The world refuses both the dark neon-glow AI landing page and the headline-over-three-cards template.

**Key Characteristics:**
- Light base (`paper` #F2F2F2 ground, `surface` #FFFFFF panels) with black (#000) instrument panels.
- One signal colour, neon orange #FF5C00; one drenched orange band per page.
- Monochrome photography and footage (`.media-mono`: grayscale + 1.06 contrast).
- Mona Sans at wide widths (wdth 104–125) with tight negative tracking; Martian Mono only for machine text and numerals.
- Pills for every control; 20–36px radii for containers.
- Soft layered shadows on light; hairline insets on black. No hard offset shadows.
- Explanatory motion with a full reduced-motion settled state.

## Colors

A greyscale world from pure white to pure black with a single neon-orange signal.

### Primary
- **Neon Signal Orange** (#FF5C00): the one colour. Active console step and node, highlight bar behind the hero's second line, status-pill dots, the reel progress segment, on-state switches, the primary button on black surfaces, focus outlines, selection, scroll progress, circuit-field signals, the "Tools we work with" band. 6.8:1 on black; only 3.1:1 on light grounds, so it never carries small text on paper or white.
- **Signal Orange, Ink Weight** (#B84100): orange for small text on light grounds (~5:1): ghost links, inline arrows, form error text.
- **Signal Orange, Soft** (#FF8A3D): a secondary stop inside orange radial glows on the robotics slab only. Never a fill or text colour.

### Neutral
- **Instrument Black** (#000000): text on light, the instrument panels (console, process and robotics slabs, project CTA card, footer), the primary button on light.
- **Raised Black** (#0E0E0E): cards, tabs, terminal and step panels sitting on black.
- **Black Hairline** (#262626): 1px inset borders and dividers on black; the console's dot grid.
- **Catalogue Grey** (#F2F2F2): the page ground (`body`), and text on black.
- **Sunk Grey** (#E8E8E8): form field wells, segmented-control tracks.
- **Panel White** (#FFFFFF): lifted cards, the secondary button, status pills, the console's switch knob, check tiles and draft card.
- **Light Hairline** (#E2E2E2): borders and rules on light; the circuit-field dots; disabled button fill.
- **Steel** (#E4E4E4): neutral chips on light (client badge, check-state tiles). Treat as a near-alias of Light Hairline.
- **Graphite** (#555555): secondary text on light (leads, captions, metadata).
- **Mute** (#8C8C8C): large text only (marquee names and big ordinal numerals at ≥1280px); ~3:1 on paper, so never body or caption size.
- **Fog** (#A3A3A3): secondary text on black (leads, telemetry labels, terminal output lines).

### Named Rules
**The One Signal Rule.** Orange is the only chroma on the page. It marks what is live, active, next or focused. It is a signal-sized area (bar, dot, segment, active row, one button), never a flat section wash, with one exception per page: the drenched "Tools we work with" band. Orange may also glow as a soft radial light behind a subject on black (the robotics slab) or faintly behind a page-hero headline (`--grad-hero`, 10%).

**The Monochrome Footage Rule.** Every photo and video in `<main>` is graded by one global rule (`main :is(img, video)`: a static `grayscale(1) contrast(1.06)` filter, never animated; `[data-color]` opts out). If a frame shows a colour other than orange, it is wrong.

**The Small Orange Text Rule.** Orange text under 24px on paper or white uses Signal Orange, Ink Weight (#B84100). Full #FF5C00 text is for black surfaces and display sizes.

## Typography

**Display Font:** Mona Sans, variable width and weight (fallback ui-sans-serif, system-ui)
**Body Font:** Mona Sans
**Label/Mono Font:** Martian Mono (fallback ui-monospace)

**Character:** A wide, confident grotesque set tight, so headlines read like product names on a launch page; a technical mono that appears only where a machine speaks.

### Hierarchy
- **Display XL** (640, wdth 115, clamp 3rem → 6rem, 0.94, -0.04em): the home hero headline only. Capped at 6rem so the two lines stay one composed block above the console.
- **Display** (620, wdth 112, clamp 2.5rem → 5.25rem, 0.98, -0.04em): page-hero H1s, the statement sentence, the closing CTA title, About's philosophy quote. Every page H1 uses the title grammar (`HeroTitle`): words resolve from blur in reading order and an orange bar wipes in behind the last word, as "Engineered." does on Home.
- **Headline** (600, wdth 108, clamp 2rem → 3.5rem, 1.04, -0.032em): section H2s.
- **Title** (580, wdth 104, clamp 1.375rem → 1.75rem, 1.18, -0.018em): card and work titles, marquee tool names, phase names.
- **Lead** (400, clamp 1.125rem → 1.375rem, 1.5): intro paragraphs, 40–46ch, in Graphite on light and Fog on black.
- **Body** (400, 1.0625rem, 1.62, -0.006em): running text, 52–56ch.
- **Small** (400 or 560 for controls, 0.9375rem, 1.5): button labels, card body, captions.
- **Label** (560, 0.8125rem, 1.4, +0.01em): status pills, tabs, badges, field labels, metadata.
- **Mono numeral** (Martian Mono 500, clamp 2.5rem → 5rem, 1, -0.02em, tabular): phase ordinals 01–06 and the engagement trio's 01–03.
- **Mono terminal** (Martian Mono 400, 0.75rem, 1.55): console terminal lines, the statement deck's code card, telemetry values (tabular).
- **Wordmark** (800, wdth 125, -0.06em): the footer's ghost "Orbact" at 6% paper on black, capped at 20vw.

### Named Rules
**The Wide Grotesque Rule.** Headings are Mona Sans set wide (wdth 104–115) and tight (-0.018em to -0.04em), weight 580–640, `text-wrap: balance`. Never a system display face, never a light weight.

**The Mono Is Machine Rule.** Martian Mono appears only for terminal lines, telemetry, step codes and numerals. Never for headings, body or button labels.

**The No Eyebrow Rule.** No kicker or eyebrow label above a heading. `SectionHeader` accepts a CMS `tag` for compatibility and does not render it. A heading opens its section on its own.

## Layout

A centred content column (`max-content` 1320px plus gutters, `clamp(20px, 4vw, 48px)`) on a 12-column grid at ≥1024px. Sections breathe on `section-y` (`clamp(72px, 10vw, 140px)`) of vertical padding. The fixed pill nav is 72px tall (`nav-h`) and scroll anchors offset by it plus 16px.

Black slabs and the orange band run nearly full-bleed: 12px side margins on phones and 16px from 768px, so the grey ground frames them. Section headers default to a split (title 5 columns, intro 7 from column 7); `center` is for the hero, statement and the engagement trio; `start` for stacked bands and the FAQ's sticky left column.

Home runs: Hero (headline; the CMS **Hero pills** list, editable in length and order, floating pills: from 1024px three keep their original spots and four to ten float in two loose, tilted columns beside the headline, alternating sides and clear of the words; below 1024 they float as a tilted cluster under the headline; more than ten fall back to a tidy row; the Orbact Console overhanging the fold) → Statement + services, one section (the statement's fanned deck revolves into the bento's three service cards, which open into small things to try; the foundation row sits underneath; see Statement → services deck) → Media reel (16:9 from 768px, 4:5 on phones, max 88svh) → Process (black slab) → Robotics (black slab) → Works (three cards) → Ecosystem (the orange band) → Ways to work (fanned engagement trio, orange middle card) → FAQ (sticky title, 7-column list) → closing CTA cards (black project card 1.45fr, white assistant card 1fr).

Responsive: breakpoints 480 / 768 / 1024 / 1280 / 1536. Below 1024 every multi-column composition collapses to a single column, and horizontal sets (process phases, works, console steps) become scroll-snap rows that bleed to the viewport edge with gutter padding. The console reorders on phones: stage first, steps as a horizontal scroller, supervisor panel last. Usable from 360px.

Phones (<768) have their own layer; every rule for it sits in a `max-width: 767px` query or on `md:hidden` elements, so 768 and up render unchanged (verified by pixel diff):
- **Thumb dock:** a black pill fixed at the bottom with the four sections and an orange Ask button. It replaces the floating chat button and hides on scroll down, while a field has focus and while the chat is open.
- **Swipe rows with dots:** the service cards, process phases, works and the engagement trio become 86%-wide scroll-snap rows. `SnapDots` follows the snapped card, jumps on tap and makes the row focusable while it scrolls. A 6ms haptic tick plays where supported.
- **Compact console:** the terminal keeps its last lines under a top fade, and the supervisor keeps Run and Approve. A tap on the robot stage steers and grips (a scroll that starts on it never grips), a horizontal swipe on the stage switches service, and the active step scrolls into view.
- **Reel:** the tabs sit in one scrollable row, a swipe on the card changes service, and the arrows step aside.
- **Statement deck:** the deck sits fanned on the first service card and deals out into the row as it scrolls in, each card revolving and opening.
- **Section length:** every section fits one phone screen (≤ 800px at 390×844). The home hero is the exception by design: it spans two screens, hero then console. Forms and legal documents are the other exceptions. Phones use a 56px section rhythm.
  - **Tabs:** `MobileTabs` with a `MobileTabBar` under the title, and panels marked `data-mtab`.
    - **Services sections:** Overview | Demo | Capabilities | Outcomes. Capabilities are a swipe row, and Outcomes is a two-card row of the list and the callout.
    - **Services connect:** How it works | The layers.
    - **About founder:** Founder | Internal agents, with the founder as a compact card (88px photo).
  - **Swipe rows** (`.swipe-row` with `SnapDots`; `contain: inline-size` so a row never widens its column):
    - the process phases, closing on the AI rule as an orange card;
    - the robotics points, under a 21:9 photo strip (the sensor overlay is hidden);
    - the roadmap stages, the principles, and the Works list.
  - **Compact cards:** the home service cards are capped at `clamp(330px, 48svh, 390px)`, and their illustrations fade out first. The console drops the joint readout, and its supervisor becomes one row. The closing cards drop their minimum heights.
  - **Long lists** fold behind "Show all N" (`MobileMore`, 2–4 shown): About industries, the agent roster, and the legal pages (3 sections shown; a deep link opens the rest).
  - **Contact:** the live brief stays on wider screens, since on phones it would sit below the send button.
  - **Footer:** the link columns fold into tap-to-open groups (`FooterGroup`).
- **Works filters:** each group is one swipeable chip row.

Inner pages (Services, Works, About, Contact) open with a page hero carrying the `PageField` circuit canvas: full viewport width, at most `min(70svh, 620px)` tall, masked to fade out before the headline. Each has one authored moment and closes on the Home closing cards (Contact closes on its FAQ):
- **Services:** hero media panel → sticky service sub-nav → one section per layer, each with its live service instrument and the CMS footage or photo as a parallax inset; capability cards and dense capability lists alternate so the page is never four identical grids → how the layers connect → the Home process stage → the tools band → FAQ.
- **Works:** filterable cards whose system outline slides up over the picture on hover or focus (fine pointers) → the ways-to-work trio.
- **Case page:** concept banner, header, media, meta, then Challenge → Approach → System (a black pipeline panel, S01–S04, ending on an orange "a person approves" step) → Human checkpoints (light cards) → Outcome → neighbours.
- **About:** hero media → the Vision card (white, circuit field in its lower-left corner) → philosophy (scrubbed words on black) → founder card beside the internal-agent roster (an orange wash steps down the rows on screen) → roadmap → "Who we serve" as the page's orange band above the industry detail grid → values.
- **Contact:** the form inside a black instrument frame, the live "Your brief" terminal, next steps, direct email and socials, FAQ.

## Elevation & Depth

A hybrid. Light surfaces lift on layered, low-opacity, soft shadows with a 1px white top highlight; black surfaces never drop-shadow onto black and separate with hairline insets and a faint top sheen instead. Floating elements (console, steps panel, supervisor panel, deck cards) take the deepest shadow so they read as objects over the page.

### Shadow Vocabulary
- **Rest lift** (`--shadow-1`: inset 0 1px 0 rgb(255 255 255 / .9), 0 1px 2px rgb(17 17 17 / .04), 0 4px 12px rgb(17 17 17 / .04)): secondary and icon buttons, nav pill, FAQ rows, light tags.
- **Card lift** (`--shadow-2`: shadow-1 plus 0 16px 40px -12px rgb(17 17 17 / .12)): white cards, status pills, engagement cards, the assistant CTA card.
- **Float** (`--shadow-3`: 0 24px 64px -16px rgb(17 17 17 / .22), 0 2px 6px rgb(17 17 17 / .06)): the scrolled nav (faded in on a pre-rendered layer), statement deck cards.
- **Ink button** (`--shadow-btn-ink`: inset 0 1px 0 rgb(255 255 255 / .16), 0 6px 16px -4px rgb(17 17 17 / .35)): the black primary pill and checked segmented options.
- **Ink hairline** (`--shadow-ink-card`: inset 0 1px 0 rgb(255 255 255 / .06), 0 0 0 1px rgb(255 255 255 / .06)): cards and icon buttons on black, with `--grad-ink-sheen` (a 6% white top fade).

### Named Rules
**The Soft Lift Rule.** Shadows are blurred, low-opacity and layered. No hard offset shadows, no coloured glows as elevation.

**The Hairline on Black Rule.** On black, depth comes from #0E0E0E raised fills and 1px #262626 insets, not from shadows.

## Shapes

Two families: pills for anything you press or read as a status (buttons, tabs, nav, status pills, badges, chips, segmented controls, reel progress segments), and big soft-radius slabs for containers, stepping down as they nest: panel 36px (slabs, band, reel, CTA cards), card 28px (cards, work media), card-sm 20px (deck cards, robotics inner cards, open FAQ row), field 14px (inputs, textareas), key 6px (check tiles, console step codes). The console frame itself is 28px on phones and 40px on desktop, with 22px and 18px inner panels.

Recurring geometry: right-angle circuit traces on a 28px dot grid (canvas), the console's 18px dot grid, a notch tab rising from the top edge of black slabs with inverse-radius corners, and the FAQ row that cross-fades from pill to card radius when it opens. Line icons are Lucide at 1.5px stroke (1.75 for small UI icons), inlined as SVG.

## Components

### Buttons
Pills that press. The primary carries the decision; the secondary is the quiet alternative.
- **Shape:** full pill (9999px); 48px tall from 768px (44px below), 22px side padding; small 40px / 16px.
- **Primary:** Instrument Black fill, Catalogue Grey label, ink-button shadow. On black surfaces it inverts to grey-on-black; in the project CTA card it is orange with a black label. A pre-rendered orange radial glow under the label fades in on hover (opacity only).
- **Secondary:** Panel White with rest lift; lifts 1px on hover.
- **Ghost:** Signal Orange, Ink Weight text with a 1px underline that scales in from the left on hover; paper on black.
- **Icon:** 40px white circle (44px on coarse pointers), raised black on ink.
- **States:** press scales to 0.97 over 120ms; arrows nudge 2px right on hover; disabled at 40% opacity; loading swaps the label for a centred spinner. Hover styles exist only under `(hover: hover) and (pointer: fine)`. Primary CTAs may be magnetic (max 6px pull within a 60px field).

### Chips
- **Status pill:** white pill with card lift, label type, and an 8px orange dot. In the hero, three float around the headline at slight rotations (≥1024px) and wrap centred below it on smaller screens.
- **Statement chip:** an inline pill inside display text (1.1em × 0.82em), black with an orange icon, or orange with a black icon.
- **Deliverable chips:** small pills on raised black inside process cards.
- **Work badge:** black pill "Concept" / "Sample" on seeded works (mandatory); steel for real client work.

### Cards / Containers
- **Corner Style:** 28px cards; 36px slabs and bands.
- **Background:** Panel White on light; Raised Black with the ink sheen on black.
- **Shadow Strategy:** card lift on light, ink hairline on black (see Elevation & Depth).
- **Internal Padding:** 24px phones, 32px from 768px, 40px for large cards; 32–48px inside CTA cards.
- **Engagement card:** white, card lift, a mono ordinal on top and title + body at the foot; the middle card is orange (the only orange fill besides the band). At ≥1024 the trio fans (±4° per step, lifted 18px per step from the centre) and a hovered card straightens and rises. Content is how a project starts, never prices.

### Inputs / Fields
- **Style:** Sunk Grey well, 1px Light Hairline border, 14px radius (or pill for single-line newsletter fields), 48px tall, body type, Graphite placeholder. On black: raised black well, black hairline, paper text.
- **Focus:** the well turns Panel White; a 2px orange outline at 2px offset (steel on black).
- **Error:** border and message in Signal Orange, Ink Weight (full orange on black), with an alert icon; messages linked through `aria-describedby`. Labels are always visible.
- **Segmented control:** native radios in a sunk-grey pill track; the checked option is a black pill.

### Navigation
A floating pill (max 760px) centred 12–16px below the top: 72% white with the page's single `backdrop-filter: blur(16px)` and rest lift. On scroll it rises 4px, gains the float shadow (pre-rendered, faded in) and the wordmark fades out; it hides on scroll down and returns on scroll up or focus. Links are Graphite, the active route takes an orange dot, the right end holds a ⌘K keycap and a black "Start a project" pill. Phones get a sheet that enters with opacity + 12px rise, plus the bottom thumb dock (see Layout). A 2px orange scroll-progress bar sits at the very top.

### Orbact Console (signature)
A black desktop-style frame (padding 10/14px, radius 28/40px) with a menu bar (the Orbact mark, service tabs in a raised-black pill track with a white active tab, a mono live clock), a left steps panel that overhangs the frame's bottom edge by 56px on desktop, a centre dot-grid stage with an SVG robot arm or node flow plus four telemetry cells, a terminal (orange prompt, white commands, fog output, orange block caret), and a light supervisor panel that overhangs the right edge at ≥1280px (supervised-autonomy switch, speed range, checklist, Approve). The active step gets a 14% orange wash with a 45% orange inset ring and an orange step code; pending steps sit at 62% opacity. Approve is orange when actionable, grey when disabled, black once done.

### Media Reel (signature)
A 36px-radius black frame with monochrome footage, a top and bottom shade gradient, pill tabs (45% black with blur; white when pressed), arrow icon buttons, a display headline with a white pill CTA, and one orange-filling segment per service. Under full motion it grows from 86% scale as it scrolls into view.

### Signal Band (signature)
The page's one orange surface: a 36px-radius band holding a headline, two text-only marquee rows (tool names on Home and Services, industries on About) in opposite directions (Title type, ink, white on hover) and drifting white icon discs in the empty corners (hidden below 768px; the lower discs only when a caption gives them room). Marquees pause on hover, focus and off screen, and wrap to static rows of whole names under reduced motion.

### Service instrument
A black 28px frame with a hairline (so it also reads on the robotics slab): a host label, "Illustrative", a pause button; the hero console's stage for that layer (robot arm, agent nodes or the automation flow) above a four-line terminal, or a terminal-only build log for the foundation layer; the human checkpoint as an orange-dot caption. It steps every 1.6s only while on screen and settles on the run's last step under reduced motion. Below a 470px stage the flow's tiles shrink, labels wrap and the system chips step aside.

### Brief terminal (Contact)
A black card that mirrors the contact form as a terminal brief (`brief $ new --type …`, service, budget, presence of name and email, message word count, then "ready to send" in orange). Browser-only, never echoes personal data, `aria-hidden` with a visible note that nothing is sent until the visitor presses send.

### Statement → services deck (signature motion)
One section, one shared element per card: each bento card carries a deck face on its back (the code card, then two monochrome photos), and the statement and bento keep their previous sizes and shapes.
- **Wide screens (≥1024): the cards ride along.** The page scrolls at full size. The deck bursts open above the sentence (4:5 cards; each face is counter-scaled so the deck reads undistorted whatever the card's bento shape). It holds while the words light up. Then the cards lift off, revolving 180° and growing as they ride along on screen while the sentence fades beneath them, and settle into their bento slots as those arrive. The heading rises in behind them, then each card opens.
  - `merge-scene.tsx` measures every card's deck offset (`--dx/--dy/--sx/--sy/--fy/--fh`) and its moments (`--a0..--o1`, px on the section's cover timeline).
  - The burst and the flight are two animations: the flight runs with fill `forwards`, eased `cubic-bezier(0.33, 1, 0.68, 1)` so the cards leave the deck at once.
- **Phones and tablets:** the deck sits fanned on the card row and deals out with the same revolve as the row scrolls in.
- **Without the scene** (reduced motion, no scroll timelines): the still section is the statement, then the bento.

### Service cards: something to try
Each card has one interaction that works the same by mouse, touch and keyboard, and stays inside the card at any height:
- **Robotics:** a reticle follows the pointer (or lands on a tap) over the photo and locks onto a detection box. The other boxes dim, the locked label turns orange, and a readout names what it is tracking. **Scan** steps through the detections.
- **Agentic AI:** the run ticks in and stops on "Awaiting approval". **Approve** sends the reply (a `reply.send` row ticks in), and **Run again** replays it. The newest rows stay; older rows give way under a top fade.
- **AI Automation:** the workflow runs on its own on screen (Orders → Inventory → Review → Report): a dot steps along, the active node outlines orange, and a caption says what happens there. Tapping a step stops the run on it.

### Circuit Field (signature)
A canvas dot grid (28px pitch, Light Hairline dots) with seven orange signals tracing right-angle paths and fading trails. Decorative and `aria-hidden`; paused off screen; under reduced motion it draws the grid once, except a `settled` field (About's Vision card, where no text sits over it), which holds one frozen frame with full trails. Always masked away from text. Used behind the home hero, every inner page hero (`PageField`), the project CTA card (30% opacity) and About's Vision card (masked to its lower-left corner).

### Motion grammar
- **Easing:** `--ease-out` (0.23, 1, 0.32, 1) for UI and entrances; `--ease-in-out` for on-screen movement; `--ease-drawer` (0.32, 0.72, 0, 1) for nav, sheets and panels; `--ease-editorial` (0.16, 1, 0.3, 1) for reveals and the hero; linear for scrubbed timelines and marquees. No `ease-in` on UI.
- **Durations:** press 120ms, hover 180, UI 220, panel 280, page 360, reveal 700, hero 1100. Reveal stagger 40ms.
- **What animates:** transform and opacity. Listed exceptions: SVG `stroke-dashoffset` (arm path, beams, detection boxes, process arcs), `clip-path` (image reveals, the hero highlight wipe), the FAQ `grid-template-rows` open, colour/background transitions on controls, and a one-time entrance blur (`filter: blur(4–6px)` → 0) on the hero words, every page H1's words, the hero pills and the console under full motion only.
- **Scroll:** CSS scroll timelines where supported (reel-grow, the statement → services deck scene in merge.css, scroll-words with unrevealed words at 0.5 opacity so they stay ≥3:1); GSAP ScrollTrigger (lazy) for the pinned process stage at ≥1024 and parallax at ≥1024 with a fine pointer (default speed 0.85 = ±75px, capped at ±80px).
- **Reduced:** `html[data-motion="reduced"]` (OS setting, the site toggle or low-power signals) stops loops, pins, scrubs, parallax, magnetic pull and marquee motion and shows every final state. The scroll-progress bar keeps tracking because it follows the user's own scroll.
- **Keyboard-initiated UI does not animate** (command palette, focus moves).

## Do's and Don'ts

### Do:
- **Do** keep the page ground Catalogue Grey (#F2F2F2) with white panels, and reserve Instrument Black (#000000) slabs for instruments: console, process, robotics, project CTA, footer.
- **Do** use Neon Signal Orange (#FF5C00) only for what is live, active, next or focused, and drench exactly one band per page.
- **Do** put every photo and video inside `.media-mono` so orange stays the only colour in a frame.
- **Do** use Signal Orange, Ink Weight (#B84100) for orange text under 24px on light grounds.
- **Do** set headings in Mona Sans wide (wdth 104–115) and tight (-0.018em to -0.04em); keep Display XL at or under 6rem.
- **Do** use pills for every control and 20–36px radii for containers, stepping down as they nest.
- **Do** lift light surfaces with `--shadow-1/2/3` and separate black surfaces with `--shadow-ink-card` hairlines.
- **Do** add a token to `app/globals.css` before using a new colour, size, radius or shadow in a component.
- **Do** give every motion a settled state under `data-motion="reduced"`, and run loops only while on screen.
- **Do** label illustrative demos as illustrative, mark seeded works with a Concept or Sample badge, and show tool names as text.

### Don't:
- **Don't** introduce a second hue, or use orange as a large flat fill outside the one band (radial glows behind a subject on black are part of the world).
- **Don't** put a kicker or eyebrow label above a heading.
- **Don't** use gradient text.
- **Don't** use Martian Mono for headings, body copy or button labels.
- **Don't** use hard offset shadows or coloured glow as elevation.
- **Don't** show colour photography or vendor logos.
- **Don't** animate width, height, top, left, box-shadow or filter outside the listed exceptions, and don't animate keyboard-initiated UI.
- **Don't** add inline scripts or style systems that need them; pages render under a nonce CSP (`script-src 'nonce-…' 'strict-dynamic'`).
- **Don't** show invented clients, metrics or testimonials, or imply full autonomy: a person approves the step that matters.

## Known deviations (open items, not rules)

- **Full-motion states are verified in a live browser, not in the settled captures.** The pinned process stage (one viewport, phases cross-fading over a ring) and the statement deck burst were checked at 1440 under full motion; the captures in `.impeccable/review/` show the reduced-motion grid and the resting fan.
- **Console and band use some raw values** (radii 10–40px, rgb shadows, the band icons' shadow) instead of tokens.

