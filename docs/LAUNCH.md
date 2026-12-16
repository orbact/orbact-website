# Launch checklist

The code side of the December 2026 site review is done. What is left needs an
account, a setting or a decision, so it is listed here in the order to do it.
Every setting below goes in **Vercel → Project → Settings → Environment
Variables** (Production, and Preview where noted). Mark keys as Sensitive.
After changing variables, redeploy so the site picks them up.

## 1. Domain

1. Buy the domain and add it in Vercel → Project → Domains.
2. Set `NEXT_PUBLIC_SITE_URL` to `https://<your-domain>` (no trailing slash).
   Canonical links, the sitemap and share images all use it.
3. After launch, add the site to Google Search Console and Bing Webmaster
   Tools and submit `/sitemap.xml`.

## 2. Business email and enquiry alerts

Enquiries are saved in Supabase either way. These three variables also email
each one to you directly, so leads arrive even when n8n is off.

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | API key from resend.com (free tier is enough) |
| `NOTIFY_EMAIL` | The inbox that should get enquiries |
| `NOTIFY_FROM` | Sender, e.g. `Orbact <hello@your-domain>`; the domain must be verified in Resend |

Set all three or none. The same email also warns you (at most once an hour)
if the CMS stops answering and the site falls back to its built-in text.

Then change `contactEmail` in Sanity (Site settings) to the new address.

## 3. Bot check (Cloudflare Turnstile)

Create a free Turnstile widget for the domain, then set:

- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` (site key, Production and Preview)
- `TURNSTILE_SECRET_KEY` (secret key)

Until both are set, forms work but are not bot-checked.

## 4. Sanity CMS

- `NEXT_PUBLIC_SANITY_PROJECT_ID`, `NEXT_PUBLIC_SANITY_DATASET` (`production`)
- `SANITY_API_READ_TOKEN`: a **Viewer** token from sanity.io/manage
- `SANITY_REVALIDATE_SECRET`: a random string of 32+ characters, also used in
  the Sanity webhook that points at `/api/revalidate`
- `NEXT_PUBLIC_SANITY_STUDIO_URL`: where the Studio is deployed

Then redeploy the Studio (`studio/`) so it has the current schema, and
delete the unused Editor token that docs/SECURITY.md flags.

## 5. Ask Orbact assistant

On Gemini's free tier the assistant is hidden for visitors in the EU/EEA, UK
and Switzerland; its buttons there open the contact page instead. To serve
everyone:

1. Use a paid Gemini API key in `GOOGLE_GENERATIVE_AI_API_KEY`.
2. Set `CHAT_FREE_TIER=false`.
3. Set `CHAT_PRICE_INPUT_PER_MTOK` and `CHAT_PRICE_OUTPUT_PER_MTOK` to the
   model's current prices so the daily spending cap (`CHAT_DAILY_BUDGET_USD`)
   works.

## 6. Booking link (optional)

Set `BOOKING_URL` to a public https booking page (Cal.com or Calendly). The
discovery-call form then shows one line linking to it. Unset, nothing shows.

## 7. Analytics

The site sends three custom events to Vercel Web Analytics: Contact sent,
Chat opened and Newsletter signup. No personal data is sent. Vercel shows
custom events only on plans that include them; check the Analytics tab.

## 8. Before you go live

- Privacy and Terms: have them reviewed, then set `approved: true` in
  `lib/content/seed/legal.ts` (or in Sanity).
- Check every social profile in Site settings exists; remove any that don't.
- Move n8n off your laptop (n8n Cloud or a small server) if you keep using it.
- Preview links ask for a Vercel login; share one from the Vercel dashboard
  when you want someone to see a preview.
