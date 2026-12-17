# Swapping a project's cover image

Every Orbact build on the Works page has a cover image. Most are illustrations
drawn for the site (flow diagrams for the automation agents, line drawings for
the hardware builds). Each one says "Illustration" on the image and in its alt
text, so nobody mistakes it for a screenshot or a photo. Replace them with real
screenshots or photos whenever you have them.

No cover was copied from another website. The only third-party images on the
site are the Unsplash and Pexels stand-ins listed in
`public/images/PROVENANCE.md` (service pages, About, and the three concept
works), each used under its free licence.

## The quick way: Sanity Studio (no code)

Use this once the builds are imported into Sanity (`docs/LAUNCH.md` section 4).
When Sanity is connected, the site shows what is in the Studio.

1. Open the Studio and go to **Works**.
2. Open the project.
3. In the **Card** tab, find **Hero image**.
4. Upload the new image. Use a landscape image, ideally 2400 × 1500 (16:10),
   JPG, under about 450 KB.
5. Update **Alt text** to describe the new image, and **Credit** to say where
   it came from (for example "Screenshot: Orbact" or "Photo: name / Unsplash").
6. Press **Publish**. The site updates within a minute.

## The code way: replace the file in the repo

Use this when Sanity isn't connected, or to change the image that the seed
import uploads.

1. Save the new image as a 2400 × 1500 JPG with the **same file name** as the
   old one, in `public/images/` (the table below lists them).
2. In `lib/content/media.ts`, update that entry's alt text and credit.
3. In `public/images/PROVENANCE.md`, update the row: source, licence, date.
4. Commit and push. If Sanity is connected, also run
   `npm --prefix studio run import:builds:replace` so Sanity gets the new file
   (this overwrites Studio edits to the build entries, see `docs/LAUNCH.md`).

## Which file belongs to which project

| Project | File in `public/images/` | What it is now |
|---|---|---|
| Research & Write Article Agent | `buildArticleAgent.jpg` | Real screenshot |
| Autonomous robot pathfinding simulator | `buildPathfinding.jpg` | Real screenshot |
| Multi-agent job application crew | `buildJobCrew.jpg` | Illustration |
| Multi-agent customer support | `buildSupport.jpg` | Illustration |
| AI meeting notes generator | `buildMeetingNotes.jpg` | Illustration |
| Code review assistant | `buildCodeReview.jpg` | Illustration |
| Product review analyzer | `buildProductReviews.jpg` | Illustration |
| Medical notes structuring assistant | `buildMedicalNotes.jpg` | Illustration |
| Smart electric quad bike | `buildQuadBike.jpg` | AI-generated render (labelled) |
| ESP32 robot car | `buildRobotCar.jpg` | AI-generated render (labelled) |
| ESP32 camera drone | `buildDrone.jpg` | AI-generated render (labelled) |
| Smart home automation with Arduino | `buildSmartHome.jpg` | AI-generated render (labelled) |
| AI intake agent | `buildIntakeAgent.jpg` | Illustration |
| Renewal and quote follow-up agent | `buildRenewalQuote.jpg` | Illustration |
| AI appointment scheduler | `buildAppointmentScheduler.jpg` | Illustration |
| Review reply agent | `buildReviewAgent.jpg` | Illustration |
| AI sales follow-up | `buildFollowUp.jpg` | Illustration |
| AI phone receptionist | `buildReceptionist.jpg` | Illustration |
| AI email responder | `buildEmailResponder.jpg` | Illustration |
| Missed-call text-back agent | `buildMissedCall.jpg` | Illustration |
| WhatsApp support and ordering agent | `buildWhatsAppAgent.jpg` | Illustration |

The agents' own READMEs mention screenshots (the intake form, the booking page,
the n8n canvas, the WhatsApp chats). Those make good replacements: they are
your own work, so there is nothing to license.

## Using an image from another website

Only use one you have the right to use (your own, or a licence that allows
commercial use, such as Unsplash or Pexels), and record it in
`public/images/PROVENANCE.md`. On an "Orbact build", never use a photo of
someone else's robot, device or product: it would present their work as yours.
