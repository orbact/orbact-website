# Video provenance

Every file under `public/media/` is listed here. All are licensed stand-ins: **replace with real Orbact footage when available**.

Fetched 2026-11-27 from Pexels under the [Pexels License](https://www.pexels.com/license/) (free for commercial use, no attribution required; credits kept anyway in `lib/content/media.ts`).

Processing for every loop (`scratchpad/scripts/make_loop.sh`): audio dropped; cut to the stated range; the last second is crossfaded into the clip's own opening second so the loop has no visible seam (seam difference measured at the same level as normal frame-to-frame motion); scaled to 1280 wide (Lanczos) at 24 fps; encoded as VP9 WebM (`-c:v libvpx-vp9 -b:v 0 -row-mt 1`, CRF noted) and H.264 MP4 (`-crf 26 -preset slow -pix_fmt yuv420p -movflags +faststart`). Poster = first frame of the loop, saved as AVIF (Pillow, q60).

| File | Slot | Source page | Author | Licence | Fetched | Processing | Status |
|---|---|---|---|---|---|---|---|
| roboticsLoop.webm / roboticsLoop.mp4 / roboticsLoop-poster.avif | `videos.roboticsLoop` | https://www.pexels.com/video/printed-circuit-board-close-up-6754820/ | Tima Miroshnichenko | Pexels License | 2026-11-27 | Source 3840×2160, 25 fps, 13.3 s. Range 1–12 s, crossfade loop, 10.0 s. Grade: `eq=contrast=1.18:brightness=-0.06:saturation=1.1:gamma=0.92` plus a slight warm colour balance (deeper shadows for the ink slab). VP9 CRF 36: 588 KB; MP4: 929 KB; poster 1280×720, 40 KB | Stand-in: replace with real Orbact footage when available |
| servicesHero.webm / servicesHero.mp4 / servicesHero-poster.avif | `videos.servicesHero` | https://www.pexels.com/video/dynamic-abstract-fiber-optic-lights-display-40058428/ | Nicola Narracci | Pexels License | 2026-11-27 | Source 1920×1080, 30 fps, 10.0 s (appears to be a CG render; Pexels does not label it AI-generated). Range 0–9.8 s, crossfade loop, 8.8 s. Grade: `eq=contrast=1.04:brightness=-0.02` to keep it dark under text. VP9 CRF 36: 2.29 MB; MP4: 1.91 MB; poster 1280×720, 42 KB | Stand-in: replace with real Orbact footage when available |
| automationLoop.webm / automationLoop.mp4 / automationLoop-poster.avif | `videos.automationLoop` | https://www.pexels.com/video/vibrant-abstract-fiber-optic-lights-display-33717724/ | Pachon in Motion | Pexels License | 2026-11-27 | Source 3840×2160, 60 fps, 8.3 s (appears to be a CG render; Pexels does not label it AI-generated). Range 0–8.2 s, crossfade loop, 7.2 s. Grade: `eq=contrast=1.05:saturation=1.05`. VP9 CRF raised to 39 to stay under 2.5 MB: 2.15 MB; MP4: 2.14 MB; poster 1280×720, 52 KB | Stand-in: replace with real Orbact footage when available |

### Phone versions (`*-sm.webm` / `*-sm.mp4`), added 2026-12-16

Each loop also ships a lighter copy for screens under 768px (picked by `<source media>` in `lib/content/media.ts`): re-encoded from the files above, scaled to 640 wide (Lanczos) at 24 fps, VP9 CRF 42 (automation 47) and H.264 CRF 29 (automation 32). Sizes: automationLoop 550 KB / 458 KB, roboticsLoop 165 KB / 242 KB, servicesHero 604 KB / 496 KB, about a quarter of the full files. Same source, author and licence as the row above them.

## Considered and rejected

- Mixkit clips (robot cells, server-room fibre, a dark CG circuit board): their pages carry the **Mixkit Restricted License**, which does not allow commercial use, so none were used. Mixkit's Free-licence circuit clips were too saturated green to pass the art direction.
- V1 loops (`D:\Work\Orbact\Website\V1\public\media`): the HyperFrames orbit loop is too dim and sparse for these slots, the agents and automation loops are synthetic UI with vendor logos (not allowed), the build loop is a light portrait (960×1200) code-and-evals UI that does not fit these dark landscape slots, and the globe/network/signal clips were desaturated or HUD-style. None were reused.
