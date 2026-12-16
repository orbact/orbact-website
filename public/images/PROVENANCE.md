# Image provenance

Every raster under `public/images/` is listed here. All are licensed stand-ins: **replace with real Orbact photography when available**.

Fetched 2026-11-27. Licences: [Unsplash License](https://unsplash.com/license) and [Pexels License](https://www.pexels.com/license/). Both are free for commercial use with no attribution required; credits are kept anyway (`credit` in `lib/content/media.ts`).

Processing for every photo (`scratchpad/scripts/process_images.py`): converted to sRGB, centre-cropped to 16:10, Lanczos-resized to 2400×1500, saved as progressive JPEG with all metadata stripped. `next/image` serves AVIF/WebP from these masters. No colour grading was applied.

| File | Slot | Source page | Author | Licence | Fetched | Processing | Status |
|---|---|---|---|---|---|---|---|
| roboticsBackdrop.jpg | `images.roboticsBackdrop` | https://unsplash.com/photos/close-up-of-dark-blue-circuit-board-pfR18JNEMv8 (CDN `photo-1592659762303-90081d34b277`) | Vishnu Mohanan | Unsplash License | 2026-11-27 | 4000×3003 source, 16:10 centre crop, 2400×1500, q82, 385 KB | Stand-in: replace with real Orbact photography when available |
| roboticsArm.jpg | `images.roboticsArm` | https://www.pexels.com/photo/robot-on-a-black-background-8438865/ | Pavel Danilyuk | Pexels License | 2026-11-27 | 5192×3466 original, 16:10 centre crop, 2400×1500, q82, 198 KB | Stand-in: replace with real Orbact photography when available |
| serviceRobotics.jpg | `images.serviceRobotics` | https://www.pexels.com/photo/close-up-shot-of-a-robotic-device-8439084/ | Pavel Danilyuk | Pexels License | 2026-11-27 | 5192×3466 original, 16:10 centre crop, 2400×1500, q82, 311 KB | Stand-in: replace with real Orbact photography when available |
| serviceAgents.jpg | `images.serviceAgents` | https://unsplash.com/photos/abstract-iridescent-curves-on-a-black-background-p-8ZW6wy1QM (CDN `photo-1775887065658-988ef1c262c6`) | Veli Batuhan Aytaç | Unsplash License | 2026-11-27 | 7680×4320 source (fetched at 3000w), 16:10 centre crop, 2400×1500, q82, 200 KB | Stand-in: replace with real Orbact photography when available |
| serviceAutomation.jpg | `images.serviceAutomation` | https://unsplash.com/photos/red-and-yellow-light-on-dark-room-PAOv9-7VBMI (CDN `photo-1607723619307-260d7a1e1f12`) | Compare Fibre | Unsplash License | 2026-11-27 | 3460×2423 source (fetched at 3000w), 16:10 centre crop, 2400×1500, q82, 231 KB | Stand-in: replace with real Orbact photography when available |
| serviceEngineering.jpg | `images.serviceEngineering` | https://unsplash.com/photos/microchip-placement-on-circuit-board-zs4gtT8thO0 (CDN `photo-1640955785023-1854685dae05`) | Vishnu Mohanan | Unsplash License | 2026-11-27 | 4592×3448 source (fetched at 3000w), 16:10 crop (focal y 0.48), 2400×1500, q80, 437 KB | Stand-in: replace with real Orbact photography when available |
| aboutLab.jpg | `images.aboutLab` | https://www.pexels.com/photo/computer-components-on-table-19895784/ | ThisIsEngineering | Pexels License | 2026-11-27 | 8192×5464 original, 16:10 centre crop, 2400×1500, q82, 332 KB | Stand-in: replace with real Orbact photography when available |
| workVision.jpg | `images.workVision` | https://unsplash.com/photos/robotic-arm-on-circuit-board-wSTCaQpiLtc (CDN `photo-1532186773960-85649e5cb70b`) | Louis Reed | Unsplash License | 2026-11-27 | 4745×3163 source (fetched at 3000w), 16:10 crop (focal y 0.6, trims the bright top), 2400×1500, q82, 291 KB | Temporary stand-in until the AI-generated project visual; then replace |
| workAgent.jpg | `images.workAgent` | CDN https://images.unsplash.com/photo-1531297484001-80022131f5a1 (photographer confirmed via the Unsplash API for V1, see V1 `docs/media-credits.md`; re-downloaded in colour) | Ales Nesetril | Unsplash License | 2026-11-27 | 4846×3431 source (fetched at 3000w), 16:10 centre crop, 2400×1500, q82, 112 KB | Temporary stand-in until the AI-generated project visual; then replace |
| workAutomation.jpg | `images.workAutomation` | https://unsplash.com/photos/a-factory-filled-with-lots-of-machines-and-boxes-h2rWePLKxvs (CDN `photo-1701328778019-e95dedbf5346`) | Hyundai Motor Group | Unsplash License | 2026-11-27 | 16:9 source (fetched at 3000w), 16:10 centre crop, 2400×1500, q75 (to stay under 450 KB), 437 KB | Temporary stand-in until the AI-generated project visual; then replace |


`placeholder.svg` still backs the unused `images.heroStill` slot in `lib/content/media.ts`.

None of these photos show Orbact's own work, people or premises, and the site must never present them as such.

| founder.webp | Supplied by Orbact (founder portrait of Saad Toor, from the V1 site; approved for use by the founder on 2026-11-27) | Orbact | Owned | 2026-11-27 | none (900x1200 WebP, monochrome) | keep |
| buildArticleAgent.jpg | `images.buildArticleAgent` | Orbact's own screenshot, from github.com/saadtoorx (Research-Write-Article-Agent/images/demo_screenshot.png) | Orbact | Owned | 2026-12-16 | 916×798 screenshot centred on black at 84% height, rounded corners, 2400×1500, q85 | Real Orbact build screenshot |
| buildPathfinding.jpg | `images.buildPathfinding` | Orbact's own screenshot, from github.com/saadtoorx (Autonomous-Robot-Pathfinding-Simulator/screenshots/pathfinding.png) | Orbact | Owned | 2026-12-16 | 517×643 screenshot centred on black at 84% height, rounded corners, 2400×1500, q85 | Real Orbact build screenshot |
| buildPlaceholder.jpg | `images.buildPlaceholder` | Made for the site: black panel with "Visual coming soon" in Inter | Orbact | Owned | 2026-12-16 | 2400×1500, q85 | Placeholder: replace with each build's own photo or screenshot |
