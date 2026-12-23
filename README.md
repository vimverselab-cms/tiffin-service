# Thalibari Tiffin

A warm home tiffin (daily meal) service theme for Dhaka in a "Ghorer Ranna" look: an asymmetric hero with a CSS tiffin-carrier stack over a thali, today's menu, weekly and monthly lunch/dinner plans with honest savings, a filterable 7 × 2 weekly rotation with Bangla dish names, portions, ingredients and allergens, and a three-step plan builder with dish swaps, add-ons, zones, slots and cut-offs that hands the plan to WhatsApp. No online payment and no health or allergen-free claims.

**Live preview:** https://vimverselab-cms.github.io/tiffin-service/

An [Astro](https://astro.build) theme for the Vimverse Lab CMS. Pages: `/`, `/menu`, `/plan`, `/policy`.

## Theme overview

**Thalibari Tiffin** is a theme for a home tiffin (daily meal) kitchen serving students, bachelor messes and small offices. Its "Ghorer Ranna" look uses warm cream, deep cocoa, terracotta, turmeric and banana-leaf green, a Fraunces serif with Inter and Hind Siliguri for Bangla names, a hand-drawn thali ring, a checkered tablecloth band and a stamped "home kitchen" badge. Light and dark themes are designed as a pair; the choice is saved per browser and follows the system setting on the first visit.

| Route | What it does |
|---|---|
| `/` | Hero with today's lunch strip and a CSS tiffin-carrier stack labelled with today's dishes, how it works, weekly/monthly plan cards with savings against the daily price and a "what's in a box" card, today's menu, kitchen story (capacity, oil, spice, no added colour, hygiene), delivery zones with slots and computed cut-offs, kitchen closures, sample reviews with a star distribution, FAQ |
| `/menu` | 7-day × lunch/dinner rotation grid with day, meal, veg/non-veg and search filters, a portion preview, empty state and reset, a dish drawer (photo, Bangla + English name, ingredients, spice, rice grams and pieces, allergens) with "Repeat this dish in my plan", and a print layout for the fridge. `/menu?day=sat` and `/menu?dish=rui-jhol` deep-link |
| `/plan` | Three-step builder: length (trial, weekly, monthly), meals, start date, spice, portion; delivery days, dish swaps (limited), add-ons; zone, slots, contact, consent. Live summary with per-day breakdown, mobile sticky bar and summary sheet, inline errors plus one error box, review dialog, WhatsApp hand-off, success screen with reference, "Save this plan" and restore. `/plan?plan=monthly-both` preselects a plan |
| `/policy#refund` | Privacy, Terms, Refund & pause, Delivery (tabs, linkable by hash) |

## Customising

- **Texts and images on the pages** are edited in the CMS (`content/data/<page>.json`, rendered by `src/pages/*.astro`). SEO titles and descriptions are in `content/seo/`.
- **Brand, WhatsApp and rules** live in `public/assets/js/config.js` only: `brand`, `refPrefix`, `whatsappNumber` (digits, international format), `phone`, `email`, `address`, `hours`, and `delivery` (`maxMealsPerDay`, `cutoffHoursBeforeSlot`, `trialDays`, `startWithinDays`, `maxSwapsPerWeek`, `minAddressLength`). Storage keys are versioned (`tf.plan.v1` …); bump the version if you change the plan shape.
- **Colours, fonts and radius** are CSS variables at the top of `public/assets/css/style.css` (`:root` for light, `html.dark` for dark) and are mapped into Tailwind in `public/assets/js/tailwind.config.js`. The CMS theme settings override the light values.
- **Dishes and the weekly rotation** are in `public/assets/js/data.js` → `dishes`. Each day and meal has one `main` (swappable) and one `side`. Fields: `id`, `day` (`sat`…`fri`), `meal`, `role`, `name`, `nameBn`, `veg`, `spice` (0–3), `riceGrams`, `roti`, `curryPieces`, `pieceNote`, `ingredients`, `allergens`, `image` (an Unsplash photo id or any URL) and `alt`. Keep allergens accurate; they are shown as listed.
- **Plans and prices**: `plans` (`pricePerMeal`, `weeks`, `features`) and `dailyPrice` (single box, used for the trial and for the savings shown on cards). Portions and add-ons (`price`, `unit` = `meal`, `day` or `week`, `max`) are next to them.
- **Zones, slots and cut-offs**: `zones` (`charge` per drop, `cutoff` hours before the slot, `active`, `slots` with `meal`, `label`, `start`). The earliest start date offered by the builder is calculated from these. `closures` lists dates the kitchen is closed; they are skipped and not billed.
- **Images**: replace Unsplash ids in `data.js` or image fields in the CMS; credits are in `CREDITS.md`. Local fallbacks are in `public/assets/img/`.

## How the WhatsApp request works

The builder validates the plan (at least one meal and one day, a start date after the cut-off, an active zone, a slot for every meal, an 11-digit `01…` mobile number, an address and the consent box), then shows the exact message in a review dialog. Only after **Continue to WhatsApp** does it open `wa.me` with the encoded text (kept under about 1,800 characters by shortening long notes). The message carries a reference such as `TF-261223-K7QX`, the plan, days, start, slots, swaps, spice/portion, add-ons, per-day price, delivery and total. Blank optional parts are left out. Nothing is booked or paid on the site; the kitchen confirms on WhatsApp.

## Price notes

Total = per-meal plan price × boxes + portion upgrade × boxes + add-ons (per box, per day or per week) + zone charge × drops (lunch and dinner are separate drops). Boxes = delivery days × meals per day; weekly plans run the chosen weekdays once, monthly plans four times, the trial for `trialDays` days at the daily price. The summary lists each delivery date and its price.

## Sell this theme

- Replace the sample brand, address, WhatsApp number and `.example` email in `config.js`.
- Rewrite the kitchen story and policies with the real kitchen's facts; keep claims factual (no health or allergen-free guarantees).
- Replace the sample reviews with real customers' words, or remove the section.
- Check every dish photo against the real food and update `alt` texts.
- Set real zones, charges, slots, cut-offs and closures, and test a full plan on a phone.

## 1. Fork

Open https://github.com/vimverselab-cms/tiffin-service and press **Fork**, choosing your own account or organization.
A fork of a public repository is also public.

## 2. Install in the CMS with the GitHub App

1. Sign in to your CMS admin as the site admin.
2. Open **Setup** and press **Connect GitHub**.
3. Install the CMS GitHub App on the account that holds your fork, and give it access to that repository.
4. Choose **Choose existing**, pick the fork and finish the wizard. The CMS detects the theme by
   `cms.config.json` and `src/cms/`, so it installs nothing over your files.
5. At the deploy step choose **hosting platform deploys it**.
   Leave **Run the CMS checks on GitHub Actions** off. This theme uses pnpm, and the workflows the CMS writes
   (CI, SSH, FTP) use npm. For your own server, use the files in `workflows/` of this repository instead.

One CMS admin manages one site, and one repository can belong to only one site.

## 3. Deploy

### GitHub Pages (already set up)

The workflow `.github/workflows/pages.yml` publishes the site on every push to `main`. In your fork open
**Settings → Pages → Build and deployment → Source** and choose **GitHub Actions**, then run the workflow once from the
**Actions** tab. The address is `https://<your-account>.github.io/<repository>/`. If you add a custom domain under
**Settings → Pages**, the next run builds for the domain automatically.

### Vercel

1. At https://vercel.com/new import your fork. Vercel detects Astro (install `pnpm install`, build `pnpm build`, output `dist`).
2. Set the Node.js version to 22.
3. Add these environment variables, then deploy (no base path is needed):

| Variable | Value |
|---|---|
| `PUBLIC_SITE_URL` | your address, for example `https://www.example.com` |
| `PUBLIC_CMS_ADMIN_ORIGINS` | optional. The CMS admin addresses allowed to edit visually. Not set, `https://8000.syedamirali.me` and `https://cms.vimverselab.com` are allowed. Set your own list to replace them, or `none` to allow no admin |

## 4. Custom domain

1. In the Vercel project open **Settings → Domains** and add your domain.
2. At your DNS provider create the records Vercel shows (usually an `A` record for the root domain and a
   `CNAME` for `www`). Vercel issues the HTTPS certificate when they resolve.
3. In the CMS open **Settings → Live address** and enter the same address. Redeploy if you changed
   `PUBLIC_SITE_URL`.

### Which CMS admins may edit the site

The visual editor only answers a CMS admin whose address is on a list. By default that list is
`https://8000.syedamirali.me` and `https://cms.vimverselab.com`. Change it with the variable
`PUBLIC_CMS_ADMIN_ORIGINS` (comma-separated, replaces the defaults) or switch it off with `none`:

- GitHub Pages: repository **Settings → Secrets and variables → Actions → Variables**, name `CMS_ADMIN_ORIGINS`.
- Vercel: **Settings → Environment Variables**, name `PUBLIC_CMS_ADMIN_ORIGINS`.
- Locally: `.env`, see `.env.example`.

## Edit the content

| What | Where |
|---|---|
| Page texts, links, images | visual editor, stored in `content/data/` |
| Page titles and descriptions | `content/seo/` |
| Colours | `content/globals/theme.json` |
| Dishes and the weekly rotation, plans and per-meal prices, add-ons, portions, delivery zones, slots and cut-offs, kitchen closures, reviews, FAQs and the WhatsApp number | `public/assets/js/config.js` and `public/assets/js/data.js` (not editable in the CMS) |

All businesses, people and organisations shown are fictional samples. Before going live, replace the sample names,
phone and WhatsApp numbers, addresses, prices and photos.
The photos load from free stock libraries; each one is listed in [CREDITS.md](CREDITS.md).

## Licence

The theme is released under the [MIT licence](LICENSE). Third-party images, fonts, icons and libraries are not
covered by it and keep their own licences.

## Develop

Needs Node.js 22.12 or newer and [pnpm](https://pnpm.io) 10.

```bash
pnpm install
pnpm dev
pnpm cms:check && pnpm build
```

Rules for developers and coding agents are in [AGENTS.md](AGENTS.md), and how the site works with the CMS in [CMS.md](CMS.md).
